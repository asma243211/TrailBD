const UI = (function() {
  const toastContainer = document.getElementById('toastContainer');
  const trailModal = document.getElementById('trailModal');
  let modalTrail = null;

  function showToast(message, type = 'info', duration = 4000) {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');

    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    toast.innerHTML = `
      <span class="toast__icon" aria-hidden="true">${icons[type] || icons.info}</span>
      <span class="toast__message">${escapeHtml(message)}</span>
      <button class="toast__close" aria-label="Dismiss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
    `;

    toast.querySelector('.toast__close').addEventListener('click', () => removeToast(toast));
    toastContainer.appendChild(toast);

    setTimeout(() => removeToast(toast), duration);
  }

  function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.style.animation = 'toastIn 0.2s ease reverse';
    setTimeout(() => toast.remove(), 200);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderTrailCard(trail, options = {}) {
    const { showWeather = true, showFavorite = true } = options;
    const isFav = Storage.isFavorite(trail.id);
    const difficultyClass = `difficulty--${trail.difficulty.toLowerCase()}`;

    const weatherHtml = showWeather ? `
      <div class="trail-card__weather" id="weather-${trail.id}">
        <svg class="trail-card__weather-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        <div class="trail-card__weather-info">
          <span class="trail-card__weather-temp">--°C</span>
          <span class="trail-card__weather-condition">Loading...</span>
        </div>
      </div>
    ` : '';

    const favoriteHtml = showFavorite ? `
      <button class="trail-card__favorite ${isFav ? 'active' : ''}" data-trail-id="${trail.id}" aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${isFav}">
        <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
    ` : '';

    return `
      <article class="trail-card" data-trail-id="${trail.id}" role="listitem">
        <div class="trail-card__image">
          <img src="${trail.image}" alt="${escapeHtml(trail.name)} trail in ${escapeHtml(trail.district)}" loading="lazy">
          <span class="trail-card__difficulty ${difficultyClass}">${trail.difficulty}</span>
          ${favoriteHtml}
        </div>
        <div class="trail-card__content">
          <h3 class="trail-card__name">${escapeHtml(trail.name)}</h3>
          <p class="trail-card__location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${escapeHtml(trail.district)}, ${escapeHtml(trail.division)}
          </p>
          <div class="trail-card__stats">
            <div class="trail-card__stat">
              <span class="trail-card__stat-value">${trail.distance}</span>
              <span class="trail-card__stat-label">Distance</span>
            </div>
            <div class="trail-card__stat">
              <span class="trail-card__stat-value">${trail.estimatedTime}</span>
              <span class="trail-card__stat-label">Time</span>
            </div>
            <div class="trail-card__stat">
              <span class="trail-card__stat-value">${trail.elevation.split(' ')[0]}</span>
              <span class="trail-card__stat-label">Elevation</span>
            </div>
          </div>
          ${weatherHtml}
          <button class="btn btn--primary trail-card__btn" data-action="view-trail" data-trail-id="${trail.id}">View Trail</button>
        </div>
      </article>
    `;
  }

  function renderTrailsGrid(trails, containerId = 'trailsGrid') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const loadingEl = document.getElementById('trailsLoading');
    const emptyEl = document.getElementById('emptyState');

    if (loadingEl) loadingEl.hidden = true;
    if (emptyEl) emptyEl.hidden = true;

    if (!trails || trails.length === 0) {
      container.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    container.innerHTML = trails.map(t => renderTrailCard(t)).join('');

    container.querySelectorAll('.trail-card__favorite').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const trailId = btn.dataset.trailId;
        const newFavorites = Storage.toggleFavorite(trailId);
        const isFav = newFavorites.includes(trailId);
        btn.classList.toggle('active', isFav);
        btn.setAttribute('aria-pressed', isFav);
        btn.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Add to favorites');
        btn.querySelector('svg').setAttribute('fill', isFav ? 'currentColor' : 'none');
        showToast(isFav ? 'Added to favorites' : 'Removed from favorites', isFav ? 'success' : 'info');
      });
    });

    container.querySelectorAll('[data-action="view-trail"]').forEach(btn => {
      btn.addEventListener('click', () => openTrailModal(btn.dataset.trailId));
    });
  }

  function updateTrailWeather(trailId, weather) {
    const weatherEl = document.getElementById(`weather-${trailId}`);
    if (!weatherEl || !weather) return;

    const tempEl = weatherEl.querySelector('.trail-card__weather-temp');
    const conditionEl = weatherEl.querySelector('.trail-card__weather-condition');
    const iconEl = weatherEl.querySelector('.trail-card__weather-icon');

    if (tempEl) tempEl.textContent = `${Math.round(weather.temperature)}°C`;
    if (conditionEl) conditionEl.textContent = weather.condition;
    if (iconEl) iconEl.outerHTML = getWeatherIcon(weather.code, 'trail-card__weather-icon');
  }

  function getWeatherIcon(code, className = '') {
    const icons = {
      0: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
      1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/><path d="M17 18a5 5 0 0 0-10 0"/></svg>',
      2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      45: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M4 14h16M4 18h16M4 10h16"/></svg>',
      48: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M4 14h16M4 18h16M4 10h16"/></svg>',
      51: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      53: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      55: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      61: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      63: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      65: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      71: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      73: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      75: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      80: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      81: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      82: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
      95: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
      96: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
      99: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${className}" aria-hidden="true"><path d="M19 12l-2-2-2 2"/><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>'
    };
    return icons[code] || icons[0];
  }

  function openTrailModal(trailId) {
    const trail = Trails.getById(trailId);
    if (!trail) return;

    modalTrail = trail;
    Storage.addRecent(trailId);

    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalLocation = document.getElementById('modalLocation');
    const modalBadges = document.getElementById('modalBadges');
    const modalDescription = document.getElementById('modalDescription');
    const modalHighlights = document.getElementById('modalHighlights');
    const modalSafety = document.getElementById('modalSafety');
    const modalWeather = document.getElementById('modalWeather');
    const modalMap = document.getElementById('modalMap');

    modalImage.innerHTML = `<img src="${trail.image}" alt="${escapeHtml(trail.name)}">`;
    modalTitle.textContent = trail.name;
    modalLocation.textContent = `${trail.district}, ${trail.division}`;

    modalBadges.innerHTML = `
      <span class="modal__badge difficulty--${trail.difficulty.toLowerCase()}">${trail.difficulty}</span>
      <span class="modal__badge">${trail.distance}</span>
      <span class="modal__badge">${trail.estimatedTime}</span>
      <span class="modal__badge">${trail.elevation}</span>
      <span class="modal__badge">Best: ${trail.bestSeason}</span>
    `;

    modalDescription.textContent = trail.description;

    const highlights = [
      `Located in ${trail.district}, ${trail.division}`,
      `${trail.difficulty} difficulty level`,
      `Trail distance: ${trail.distance}`,
      `Estimated time: ${trail.estimatedTime}`,
      `Max elevation: ${trail.elevation}`,
      `Best season: ${trail.bestSeason}`
    ];
    modalHighlights.innerHTML = highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('');

    const safetyTips = [
      'Check weather conditions before starting',
      'Carry sufficient water and snacks',
      'Wear appropriate footwear and clothing',
      'Inform someone about your route and return time',
      'Carry a basic first-aid kit',
      'Respect local communities and wildlife',
      'Stay on marked trails',
      'Carry a power bank for emergency communication'
    ];
    modalSafety.innerHTML = safetyTips.map(s => `<li>${escapeHtml(s)}</li>`).join('');

    modalWeather.innerHTML = `
      <div class="weather-mini">
        <svg class="weather-mini__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/></svg>
        <div class="weather-mini__details">
          <span class="weather-mini__condition">Loading weather...</span>
          <span class="weather-mini__extra">Fetching current conditions</span>
        </div>
      </div>
    `;

    if (typeof Weather !== 'undefined') {
      Weather.fetchForTrail(trail).then(data => {
        if (data && modalWeather) {
          modalWeather.innerHTML = renderMiniWeather(data);
        }
      }).catch(() => {
        if (modalWeather) modalWeather.innerHTML = '<p class="weather-mini__condition">Weather unavailable</p>';
      });
    }

    setTimeout(() => {
      if (typeof MapModule !== 'undefined' && modalMap) {
        MapModule.initModalMap(modalMap, trail);
      }
    }, 100);

    trailModal.showModal();
    document.body.style.overflow = 'hidden';
  }

  function closeTrailModal() {
    trailModal.close();
    document.body.style.overflow = '';
    modalTrail = null;
  }

  function renderMiniWeather(data) {
    const current = data.current;
    return `
      <div class="weather-mini">
        ${getWeatherIcon(current.weather_code, 'weather-mini__icon')}
        <div class="weather-mini__details">
          <span class="weather-mini__temp">${Math.round(current.temperature)}°C</span>
          <span class="weather-mini__condition">${getWeatherDescription(current.weather_code)}</span>
          <span class="weather-mini__extra">Feels like ${Math.round(current.apparent_temperature)}°C • Rain ${current.precipitation_probability || 0}% • Wind ${current.wind_speed} km/h</span>
        </div>
      </div>
    `;
  }

  function getWeatherDescription(code) {
    const descriptions = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Depositing rime fog',
      51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
      80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail'
    };
    return descriptions[code] || 'Unknown';
  }

  function renderWeatherFull(data, trailName) {
    if (!data) return '<div class="loading"><div class="spinner"></div><p>Weather data unavailable</p></div>';

    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;

    return `
      <div class="weather-current">
        <div class="weather-main">
          <div class="weather-main__header">
            <div class="weather-main__location">
              <h3>${escapeHtml(trailName)}</h3>
              <p>Current conditions as of ${formatTime(new Date())}</p>
            </div>
            ${getWeatherIcon(current.weather_code, 'weather-main__icon')}
          </div>
          <div class="weather-main__current">
            <span class="weather-main__temp">${Math.round(current.temperature)}°C</span>
            <div class="weather-main__details">
              <div class="weather-detail">
                <span class="weather-detail__label">Feels Like</span>
                <span class="weather-detail__value">${Math.round(current.apparent_temperature)}°C</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Condition</span>
                <span class="weather-detail__value">${getWeatherDescription(current.weather_code)}</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Rain Probability</span>
                <span class="weather-detail__value">${current.precipitation_probability || 0}%</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Wind</span>
                <span class="weather-detail__value">${current.wind_speed} km/h</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Humidity</span>
                <span class="weather-detail__value">${current.relative_humidity}%</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">UV Index</span>
                <span class="weather-detail__value">${current.uv_index || 0}</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Pressure</span>
                <span class="weather-detail__value">${current.pressure} hPa</span>
              </div>
              <div class="weather-detail">
                <span class="weather-detail__label">Cloud Cover</span>
                <span class="weather-detail__value">${current.cloud_cover}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="weather-advisory">
        <h3 class="weather-advisory__title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          Trail Conditions
        </h3>
        <p class="weather-advisory__message">${getWeatherAdvisory(current, daily)}</p>
        <p class="weather-advisory__disclaimer">Weather information is for planning purposes only. Conditions can change rapidly in mountainous areas. Always check local conditions before departure.</p>
      </div>

      <div class="weather-hourly">
        <h3 class="weather-hourly__title">Next 24 Hours</h3>
        <div class="weather-hourly__scroll" role="list" aria-label="Hourly forecast">
          ${hourly.time.slice(0, 24).map((time, i) => `
            <div class="weather-hourly__card" role="listitem">
              <div class="weather-hourly__time">${formatHour(new Date(time))}</div>
              ${getWeatherIcon(hourly.weather_code[i], 'weather-hourly__icon')}
              <div class="weather-hourly__temp">${Math.round(hourly.temperature_2m[i])}°C</div>
              <div class="weather-hourly__rain">${hourly.precipitation_probability[i]}% rain</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="weather-daily">
        <h3 class="weather-daily__title">7-Day Forecast</h3>
        <div class="weather-daily__list" role="list" aria-label="Daily forecast">
          ${daily.time.map((date, i) => `
            <div class="weather-daily__item" role="listitem">
              <div class="weather-daily__day">${formatDay(new Date(date))}</div>
              ${getWeatherIcon(daily.weather_code[i], 'weather-daily__icon')}
              <div class="weather-daily__temps">
                <span class="weather-daily__high">${Math.round(daily.temperature_2m_max[i])}°</span>
                <span class="weather-daily__low">${Math.round(daily.temperature_2m_min[i])}°</span>
              </div>
              <div class="weather-daily__rain">${daily.precipitation_probability_max[i]}% rain</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function getWeatherAdvisory(current, daily) {
    const advisories = [];

    if (current.precipitation > 5 || (current.precipitation_probability || 0) > 70) {
      advisories.push('Heavy rain expected. Trails may become slippery and dangerous. Consider postponing your trek.');
    } else if (current.precipitation > 0 || (current.precipitation_probability || 0) > 40) {
      advisories.push('Rain is likely. Carry waterproof gear and protect electronic devices.');
    }

    if (current.temperature > 32) {
      advisories.push('High temperatures may cause heat exhaustion. Start early, carry extra water, and rest in shade.');
    } else if (current.temperature < 10) {
      advisories.push('Cool temperatures. Layer clothing and prepare for wind chill at higher elevations.');
    }

    if (current.wind_speed > 30) {
      advisories.push('Strong winds expected. Avoid exposed ridges and watch for falling branches.');
    }

    if ((current.uv_index || 0) > 7) {
      advisories.push('UV levels are high. Apply sunscreen, wear a hat and sunglasses.');
    }

    const maxRain = Math.max(...(daily.precipitation_probability_max || [0]));
    if (maxRain > 70) {
      advisories.push('High rain probability over the next 7 days. Plan accordingly and check forecasts daily.');
    }

    if (advisories.length === 0) {
      advisories.push('Weather looks favorable for trekking. Still, always prepare for changing conditions in the hills.');
    }

    return advisories.join(' ');
  }

  function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  function formatHour(date) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
  }

  function formatDay(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  function setActiveNav(section) {
    document.querySelectorAll('.nav__link').forEach(link => {
      link.setAttribute('aria-current', link.dataset.section === section ? 'page' : 'false');
    });
  }

  function showSection(sectionId) {
    document.querySelectorAll('main > section').forEach(section => {
      section.hidden = section.id !== sectionId;
    });
    setActiveNav(sectionId);
    window.scrollTo(0, 0);
  }

  function initDarkMode() {
    const toggle = document.getElementById('darkModeToggle');
    const isDark = Storage.getDarkMode();
    Storage.setDarkMode(isDark);
    toggle.setAttribute('aria-pressed', isDark);

    toggle.addEventListener('click', () => {
      const newDark = !document.documentElement.hasAttribute('data-theme') || document.documentElement.getAttribute('data-theme') === 'light';
      Storage.setDarkMode(newDark);
      toggle.setAttribute('aria-pressed', newDark);
    });
  }

  function initMobileMenu() {
    const hamburger = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');

    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', !isOpen);
      navMenu.classList.toggle('is-open');
    });

    document.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
      });
    });
  }

  function initModal() {
    const closeBtns = trailModal.querySelectorAll('.modal__close, #modalCloseBtn');
    closeBtns.forEach(btn => btn.addEventListener('click', closeTrailModal));

    trailModal.addEventListener('click', (e) => {
      if (e.target === trailModal || e.target.classList.contains('modal__overlay')) {
        closeTrailModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && trailModal.open) {
        closeTrailModal();
      }
    });
  }

  return {
    showToast,
    renderTrailCard,
    renderTrailsGrid,
    updateTrailWeather,
    openTrailModal,
    closeTrailModal,
    renderWeatherFull,
    setActiveNav,
    showSection,
    initDarkMode,
    initMobileMenu,
    initModal
  };
})();