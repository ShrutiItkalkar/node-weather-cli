# Node Weather CLI

A simple command-line interface (CLI) application that fetches and displays weather information for any city.

## Description

Node Weather CLI is a lightweight Node.js application that allows you to quickly check the current weather conditions for any city from your terminal. It uses the free Open-Meteo API to fetch real-time weather data without requiring an API key.

## Features

- 🌍 Search weather by city name
- 🌡️ Displays current temperature in Celsius
- 🌤️ Shows weather conditions (Clear, Cloudy, Rainy, etc.)
- 💨 Reports wind speed
- ⚡ Fast and lightweight
- 🔓 No API key required
- ✅ Error handling for invalid cities and network issues

## Installation

No additional dependencies needed! The application uses only Node.js built-in modules.

1. Clone or download the project
2. Navigate to the project directory:
   ```bash
   cd node-weather-cli
   ```

## Usage

Run the application from the terminal with a city name:

```bash
node index.js "City Name"
```

### Examples

```bash
node index.js "New York"
node index.js "London"
node index.js "Tokyo"
node index.js "Paris"
```

### Output

```
Fetching weather for "New York"...

✓ Weather in New York, United States:
  Temperature: -4.5°C
  Condition: Partly cloudy
  Wind Speed: 8.9 km/h
```

## Error Handling

The application gracefully handles the following errors:

- **Missing city argument**: Prompts you to provide a city name
- **City not found**: Displays an error message if the city cannot be found
- **Network errors**: Handles API connection failures

### Error Examples

```bash
# Missing city name
node index.js
# Error: Please provide a city name as an argument
# Usage: node index.js "City Name"

# Invalid city
node index.js "InvalidCityXYZ123"
# Error: Failed to get city coordinates: City "InvalidCityXYZ123" not found
```

## API

This project uses the open-source [Open-Meteo API](https://open-meteo.com/):

- **Geocoding API**: Converts city names to coordinates
- **Weather API**: Fetches current weather data based on coordinates

## Requirements

- Node.js (v14 or higher)

## License

ISC
