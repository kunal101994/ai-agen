export const weatherTool = {
  definition: {
    type: 'function',
    function: {
      name: 'get_weather',
      description:
        'Gets current weather information for a given city or location. Returns temperature, conditions, humidity, and wind speed.',
      parameters: {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'The city and country, e.g., "London, UK" or "New York, US"',
          },
          unit: {
            type: 'string',
            enum: ['celsius', 'fahrenheit'],
            description: 'Temperature unit. Defaults to celsius.',
          },
        },
        required: ['location'],
      },
    },
  },

  execute: async ({ location, unit = 'celsius' }) => {
    try {
      // Using Open-Meteo (free, no API key needed) + geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        return { error: `Location "${location}" not found.` };
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      const tempUnit = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius';

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=${tempUnit}`
      );
      const weatherData = await weatherRes.json();
      const current = weatherData.current;

      const weatherCodes = {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Foggy', 51: 'Light drizzle', 61: 'Light rain', 71: 'Light snow',
        80: 'Rain showers', 95: 'Thunderstorm',
      };

      const condition = weatherCodes[current.weather_code] || 'Unknown';
      const symbol = unit === 'fahrenheit' ? '°F' : '°C';

      return {
        location: `${name}, ${country}`,
        temperature: `${current.temperature_2m}${symbol}`,
        humidity: `${current.relative_humidity_2m}%`,
        windSpeed: `${current.wind_speed_10m} km/h`,
        condition,
        unit: tempUnit,
      };
    } catch (error) {
      return { error: `Weather fetch error: ${error.message}` };
    }
  },
};

