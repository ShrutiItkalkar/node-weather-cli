import https from 'https';

// Constants and configuration
const CONFIG = {
  REQUEST_TIMEOUT: 5000,
  GEOCODING_API: 'https://geocoding-api.open-meteo.com/v1/search',
  WEATHER_API: 'https://api.open-meteo.com/v1/forecast',
  CACHE_TTL: 3600000 // 1 hour in milliseconds
};

// Weather code to description mapping (static for performance)
const WEATHER_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Foggy',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail'
};

// Simple in-memory cache for city coordinates
const cache = new Map();

// Function to make HTTPS requests with timeout
function makeRequest(url, timeout = CONFIG.REQUEST_TIMEOUT) {
  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(() => {
      req.abort();
      reject(new Error(`Request timeout after ${timeout}ms`));
    }, timeout);

    const req = https.get(url, { headers: { 'User-Agent': 'node-weather-cli' } }, (res) => {
      let data = '';
      const maxResponseSize = 1024 * 1024; // 1MB limit

      res.on('data', (chunk) => {
        data += chunk;
        if (data.length > maxResponseSize) {
          clearTimeout(timeoutHandle);
          req.abort();
          reject(new Error('Response too large'));
        }
      });

      res.on('end', () => {
        clearTimeout(timeoutHandle);
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error('Invalid JSON response from API'));
          }
        } else {
          reject(new Error(`API returned status ${res.statusCode}`));
        }
      });
    });

    req.on('error', (error) => {
      clearTimeout(timeoutHandle);
      reject(new Error(`Network error: ${error.message}`));
    });

    req.on('abort', () => {
      clearTimeout(timeoutHandle);
    });
  });
}

// Function to get city coordinates using Open-Meteo Geocoding API with caching
async function getCityCoordinates(cityName) {
  // Input validation
  if (!cityName || typeof cityName !== 'string') {
    throw new Error('City name must be a non-empty string');
  }

  const normalizedName = cityName.trim().toLowerCase();
  
  // Check cache first
  const cacheKey = `city:${normalizedName}`;
  const cachedData = cache.get(cacheKey);
  if (cachedData && Date.now() - cachedData.timestamp < CONFIG.CACHE_TTL) {
    return cachedData.data;
  }

  const encodedCity = encodeURIComponent(cityName);
  const url = `${CONFIG.GEOCODING_API}?name=${encodedCity}&count=1&language=en&format=json`;

  try {
    const data = await makeRequest(url);
    
    if (!data.results || data.results.length === 0) {
      throw new Error(`City not found: "${cityName}"`);
    }

    const city = data.results[0];
    const cityInfo = {
      latitude: Math.round(city.latitude * 100) / 100,
      longitude: Math.round(city.longitude * 100) / 100,
      name: city.name,
      country: city.country || 'Unknown'
    };

    // Store in cache
    cache.set(cacheKey, { data: cityInfo, timestamp: Date.now() });
    
    return cityInfo;
  } catch (error) {
    throw new Error(`Failed to get city coordinates: ${error.message}`);
  }
}

// Function to get weather data using Open-Meteo Weather API
async function getWeather(latitude, longitude) {
  // Input validation
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Invalid latitude or longitude');
  }

  const url = `${CONFIG.WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&timezone=auto`;

  try {
    const data = await makeRequest(url);
    if (!data.current) {
      throw new Error('No weather data in response');
    }
    return data.current;
  } catch (error) {
    throw new Error(`Failed to fetch weather data: ${error.message}`);
  }
}

// Function to interpret WMO weather code
function getWeatherDescription(code) {
  return WEATHER_CODES[code] || 'Unknown weather';
}

// Main function
async function main() {
  // Get city name from command-line arguments
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Error: Please provide a city name as an argument');
    console.error('Usage: node index.js "City Name"');
    process.exit(1);
  }

  const cityName = args.join(' ');

  try {
    console.log(`Fetching weather for "${cityName}"...`);

    // Get city coordinates
    const cityInfo = await getCityCoordinates(cityName);

    // Get weather data
    const weather = await getWeather(cityInfo.latitude, cityInfo.longitude);

    // Extract and format weather information
    const weatherDesc = getWeatherDescription(weather.weather_code);
    const temp = weather.temperature_2m;
    const windSpeed = weather.wind_speed_10m;
    const humidity = weather.relative_humidity_2m;

    // Display the weather information
    console.log(`\n✓ Weather in ${cityInfo.name}, ${cityInfo.country}:`);
    console.log(`  Temperature: ${temp}°C`);
    console.log(`  Condition: ${weatherDesc}`);
    console.log(`  Wind Speed: ${windSpeed} km/h`);
    console.log(`  Humidity: ${humidity}%\n`);

  } catch (error) {
    console.error(`\n✗ Error: ${error.message}\n`);
    process.exit(1);
  }
}

// Run the application
main();
