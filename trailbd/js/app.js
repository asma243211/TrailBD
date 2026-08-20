const App = (function() {
  let isInitialized = false;

  async function init() {
    if (isInitialized) return;

    try {
      UI.initDarkMode();
      UI.initMobileMenu();
      UI.initModal();
      Filters.init();

      await Trails.load();

      setupEventListeners();
      setupFilterSubscription();
      setupTrailSubscription();

      MapModule.initMainMap();

      loadLastSelectedTrail();
      renderFavorites();

      isInitialized = true;
      console.log('TrailBD initialized successfully');
    } catch (error) {
      console.error('Initialization error:', error);
      UI.showToast('Failed to initialize application', 'error');
    }
  }

  function setupEventListeners() {
    const navLinks = document.querySelectorAll('.nav__link[data-section]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;
        UI.showSection(section);
        history.pushState(null, '', `#${section}`);
      });
    });

    document.getElementById('heroLocationBtn').addEventListener('click', handleMyLocation);
    document.getElementById('myLocationBtn').addEventListener('click', handleMyLocation);
    document.getElementById('myWeatherBtn').addEventListener('click', handleMyWeather);

    document.getElementById('startTrackingBtn').addEventListener('click', handleStartTracking);
    document.getElementById('stopTrackingBtn').addEventListener('click', handleStopTracking);
    document.getElementById('centerMapBtn').addEventListener('click', () => MapModule.centerOnUser());

    document.getElementById('cmdStartTracking').addEventListener('click', handleStartTracking);
    document.getElementById('cmdGetLocation').addEventListener('click', handleMyLocation);
    document.getElementById('cmdBackTrails').addEventListener('click', () => UI.showSection('explore'));

    document.getElementById('modalStartTracking').addEventListener('click', handleStartTracking);
    document.getElementById('modalGetLocation').addEventListener('click', handleMyLocation);
    document.getElementById('modalCloseBtn').addEventListener('click', UI.closeTrailModal);

    document.getElementById('weatherTrailSelect').addEventListener('change', (e) => {
      const trailId = e.target.value;
      if (trailId) {
        const trail = Trails.getById(trailId);
        if (trail) loadWeatherForTrail(trail);
      } else {
        clearWeatherDisplay();
      }
    });

    document.getElementById('closeGpsBtn').addEventListener('click', () => {
      document.getElementById('gpsPanel').hidden = true;
    });

    window.addEventListener('popstate', () => {
      const hash = window.location.hash.slice(1) || 'home';
      UI.showSection(hash);
    });

    const initialHash = window.location.hash.slice(1) || 'home';
    UI.showSection(initialHash);
  }

  function setupFilterSubscription() {
    Filters.subscribe(({ filters, search }) => {
      if (search) {
        Trails.search(search);
      } else {
        Trails.filter(filters);
      }
    });
  }

  function setupTrailSubscription() {
    Trails.subscribe((trails) => {
      UI.renderTrailsGrid(trails);
      loadWeatherForVisibleTrails(trails);
    });
  }

  async function loadWeatherForVisibleTrails(trails) {
    const trailsToLoad = trails.slice(0, 6);
    for (const trail of trailsToLoad) {
      try {
        const data = await Weather.fetchForTrail(trail);
        if (data && data.current) {
          UI.updateTrailWeather(trail.id, {
            temperature: data.current.temperature_2m,
            condition: Weather.getWeatherDescription(data.current.weather_code),
            code: data.current.weather_code
          });
        }
      } catch (e) {
        console.warn(`Weather load failed for ${trail.name}:`, e);
      }
    }
  }

  async function loadWeatherForTrail(trail) {
    const weatherContent = document.getElementById('weatherContent');
    weatherContent.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading weather data...</p></div>';

    try {
      const data = await Weather.fetchForTrail(trail);
      Weather.setCurrent(trail, data);
      weatherContent.innerHTML = UI.renderWeatherFull(data, trail.name);
    } catch (error) {
      console.error('Weather fetch error:', error);
      weatherContent.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <h3>Weather Unavailable</h3>
          <p>Unable to load weather data. Please check your connection and try again.</p>
          <button class="btn btn--primary" onclick="App.loadWeatherForTrail(Trails.getById('${trail.id}'))">Retry</button>
        </div>
      `;
    }
  }

  function clearWeatherDisplay() {
    const weatherContent = document.getElementById('weatherContent');
    weatherContent.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        <h3>Select a Trail</h3>
        <p>Choose a trekking destination from the dropdown to view its weather forecast</p>
      </div>
    `;
  }

  async function handleMyLocation() {
    UI.showToast('Getting your location...', 'info');
    try {
      const position = await GPS.getCurrentPosition();
      const { latitude, longitude, accuracy } = position.coords;

      UI.showToast(`Location found: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`, 'success');

      if (window.MapModule) {
        MapModule.showUserLocation(latitude, longitude, accuracy);
        MapModule.centerOnUser();
      }

      try {
        const { data } = await Weather.fetchForUserLocation();
        Weather.setCurrent({ name: 'Your Location' }, data);
        showMyWeather(data);
      } catch (e) {
        console.warn('Weather for user location failed:', e);
      }
    } catch (error) {
      let message = 'Unable to get location';
      if (error.code === error.PERMISSION_DENIED) {
        message = 'Location permission denied. Please enable location access in browser settings.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        message = 'Location unavailable. Please try again.';
      } else if (error.code === error.TIMEOUT) {
        message = 'Location request timed out. Please try again.';
      }
      UI.showToast(message, 'error');
    }
  }

  function showMyWeather(data) {
    const weatherContent = document.getElementById('weatherContent');
    const current = data.current;
    weatherContent.innerHTML = `
      <div class="weather-current">
        <div class="weather-main">
          <div class="weather-main__header">
            <div class="weather-main__location">
              <h3>Weather Near You</h3>
              <p>Current conditions as of ${new Date().toLocaleTimeString()}</p>
            </div>
            ${Weather.getWeatherIcon(current.weather_code, 'weather-main__icon')}
          </div>
          <div class="weather-main__current">
            <span class="weather-main__temp">${Math.round(current.temperature_2m)}°C</span>
            <div class="weather-main__details">
              <div class="weather-detail">
                <span class="weather-detail__label">Feels Like</span>
                <span class="weather-detail__value">${Math.round(current.apparent_temperature)}°C</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Condition</span>
                <span class="weather-detail__value">${Weather.getWeatherDescription(current.weather_code)}</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Rain</span>
                <span class="weather-detail__value">${current.precipitation} mm</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Wind</span>
                <span class="weather-detail__value">${current.wind_speed_10m} km/h</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Humidity</span>
                <span class="weather-detail__value">${current.relative_humidity_2m}%</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Pressure</span>
                <span class="weather-detail__value">${current.pressure_msl} hPa</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  async function handleStartTracking() {
    const trail = MapModule.getSelectedTrail();
    if (!trail) {
      UI.showToast('Please select a trail first', 'warning');
      return;
    }

    try {
      await GPS.startTracking();
      UI.showToast('GPS tracking started', 'success');
    } catch (error) {
      UI.showToast('Failed to start tracking: ' + error.message, 'error');
    }
  }

  function handleStopTracking() {
    GPS.stopTracking();
    UI.showToast('GPS tracking stopped', 'info');
  }

  async function handleMyWeather() {
    UI.showToast('Getting weather for your location...', 'info');
    try {
      const { data } = await Weather.fetchForUserLocation();
      Weather.setCurrent({ name: 'Your Location' }, data);
      showMyWeather(data);
      UI.showToast('Weather loaded', 'success');
    } catch (error) {
      UI.showToast('Unable to get weather: ' + error.message, 'error');
    }
  }

  function loadLastSelectedTrail() {
    const lastTrailId = Storage.getLastTrail();
    if (lastTrailId) {
      const trail = Trails.getById(lastTrailId);
      if (trail) {
        const mapSelect = document.getElementById('mapTrailSelect');
        const weatherSelect = document.getElementById('weatherTrailSelect');
        if (mapSelect) mapSelect.value = lastTrailId;
        if (weatherSelect) weatherSelect.value = lastTrailId;
        MapModule.showTrailOnMap(trail);
        loadWeatherForTrail(trail);
      }
    }
  }

  function renderFavorites() {
    const favoritesGrid = document.getElementById('favoritesGrid');
    const favoritesEmpty = document.getElementById('favoritesEmpty');
    const favoriteIds = Storage.getFavorites();

    if (!favoritesGrid) return;

    if (favoriteIds.length === 0) {
      favoritesGrid.innerHTML = '';
      if (favoritesEmpty) favoritesEmpty.hidden = false;
      return;
    }

    if (favoritesEmpty) favoritesEmpty.hidden = true;
    const favoriteTrails = Trails.getByIds(favoriteIds);
    favoritesGrid.innerHTML = favoriteTrails.map(t => UI.renderTrailCard(t, { showWeather: false })).join('');

    favoritesGrid.querySelectorAll('[data-action="view-trail"]').forEach(btn => {
      btn.addEventListener('click', () => UI.openTrailModal(btn.dataset.trailId));
    });
  }

  window.App = {
    init,
    loadWeatherForTrail,
    renderFavorites
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();