const Weather = (function() {
  const BASE_URL = 'https://api.open-meteo.com/v1/forecast';
  const CACHE_DURATION = 30 * 60 * 1000;
  let currentWeatherData = null;
  let currentTrail = null;

  async function fetchWeather(lat, lon) {
    const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    const cached = Storage.getCachedWeather(cacheKey, CACHE_DURATION);
    if (cached) return cached;

    const params = new URLSearchParams({
      latitude: lat.toString(),
      longitude: lon.toString(),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m',
      hourly: 'temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max,uv_index_max',
      forecast_days: '7',
      timezone: 'auto',
      wind_speed_unit: 'kmh',
      temperature_unit: 'celsius',
      precipitation_unit: 'mm'
    });

    try {
      const response = await fetch(`${BASE_URL}?${params}`);
      if (!response.ok) throw new Error(`Weather API error: ${response.status}`);
      const data = await response.json();
      Storage.setWeatherCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Weather fetch error:', error);
      throw error;
    }
  }

  async function fetchForTrail(trail) {
    const loc = trail.weatherLocation || { lat: trail.latitude, lon: trail.longitude };
    return fetchWeather(loc.lat, loc.lon);
  }

  async function fetchForUserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const data = await fetchWeather(position.coords.latitude, position.coords.longitude);
            resolve({ data, coords: position.coords });
          } catch (e) {
            reject(e);
          }
        },
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }

  function getCurrent() {
    return currentWeatherData;
  }

  function setCurrent(trail, data) {
    currentTrail = trail;
    currentWeatherData = data;
  }

  function getCurrentTrail() {
    return currentTrail;
  }

  function clearCurrent() {
    currentWeatherData = null;
    currentTrail = null;
  }

  function getWeatherDescription(code) {
    const descriptions = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Depositing rime fog',
      51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
      56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      66: 'Light freezing rain', 67: 'Heavy freezing rain',
      71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
      77: 'Snow grains',
      80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
      85: 'Slight snow showers', 86: 'Heavy snow showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
    };
    return descriptions[code] || 'Unknown';
  }

  function getWeatherIcon(code, className = '') {
    const icons = {
      0: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
      1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/><path d="M17 18a5 5 0 0 0-10 0"/></svg>',
      2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      45: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M4 14h16M4 18h16M4 10h16"/></svg>',
      48: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M4 14h16M4 18h16M4 10h16"/></svg>',
      51: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      53: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      55: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      61: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      63: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      65: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      71: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      73: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      75: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      80: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      81: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      82: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      95: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
      96: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
      99: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="' + className + '" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>'
    };
    return icons[code] || icons[0];
  }

  function formatHourlyTime(timeStr) {
    const date = new Date(timeStr);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
  }

  function formatDailyDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  return {
    fetchWeather,
    fetchForTrail,
    fetchForUserLocation,
    getCurrent,
    setCurrent,
    getCurrentTrail,
    clearCurrent,
    getWeatherDescription,
    getWeatherIcon,
    formatHourlyTime,
    formatDailyDate
  };
})();