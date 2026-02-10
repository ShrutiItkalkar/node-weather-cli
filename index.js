import https from 'https';

// Function to make HTTPS requests
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error('Failed to parse API response'));
          }
        } else {
          reject(new Error(`API returned status code ${res.statusCode}`));
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

// Function to get city coordinates using Open-Meteo Geocoding API
async function getCityCoordinates(cityName) {
  const encodedCity = encodeURIComponent(cityName);
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodedCity}&count=1&language=en&format=json`;

  try {
    const data = await makeRequest(url);
    
    if (!data.results || data.results.length === 0) {
      throw new Error(`City "${cityName}" not found`);
    }

    const city = data.results[0];
    return {
      latitude: city.latitude,
      longitude: city.longitude,
      name: city.name,
      country: city.country
    };
  } catch (error) {
    throw new Error(`Failed to get city coordinates: ${error.message}`);
  }
}

// Function to get weather data using Open-Meteo Weather API
async function getWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`;

  try {
    const data = await makeRequest(url);
    return data.current;
  } catch (error) {
    throw new Error(`Failed to fetch weather data: ${error.message}`);
  }
}

// Function to interpret WMO weather code
function getWeatherDescription(code) {
  const weatherCodes = {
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

  return weatherCodes[code] || 'Unknown weather';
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

    // Display the weather information
    const weatherDesc = getWeatherDescription(weather.weather_code);
    const temp = weather.temperature_2m;
    const windSpeed = weather.wind_speed_10m;

    console.log(`\n✓ Weather in ${cityInfo.name}, ${cityInfo.country}:`);
    console.log(`  Temperature: ${temp}°C`);
    console.log(`  Condition: ${weatherDesc}`);
    console.log(`  Wind Speed: ${windSpeed} km/h\n`);

  } catch (error) {
    console.error(`\n✗ Error: ${error.message}\n`);
    process.exit(1);
  }
}

// Run the application
main();
