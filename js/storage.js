const Storage = (function() {
  const KEYS = {
    FAVORITES: 'trailbd_favorites',
    RECENT: 'trailbd_recent',
    DARK_MODE: 'trailbd_dark_mode',
    LAST_TRAIL: 'trailbd_last_trail',
    WEATHER_CACHE: 'trailbd_weather_cache',
    USER_PREFS: 'trailbd_user_prefs'
  };

  const DEFAULT_PREFS = {
    units: 'metric',
    autoRefreshWeather: false,
    showGpsPanel: true,
    mapStyle: 'standard'
  };

  function get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.warn(`Storage read error for ${key}:`, e);
      return defaultValue;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn(`Storage write error for ${key}:`, e);
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.warn(`Storage remove error for ${key}:`, e);
      return false;
    }
  }

  function getFavorites() {
    return get(KEYS.FAVORITES, []);
  }

  function addFavorite(trailId) {
    const favorites = getFavorites();
    if (!favorites.includes(trailId)) {
      favorites.push(trailId);
      set(KEYS.FAVORITES, favorites);
    }
    return favorites;
  }

  function removeFavorite(trailId) {
    const favorites = getFavorites().filter(id => id !== trailId);
    set(KEYS.FAVORITES, favorites);
    return favorites;
  }

  function toggleFavorite(trailId) {
    const favorites = getFavorites();
    if (favorites.includes(trailId)) {
      return removeFavorite(trailId);
    }
    return addFavorite(trailId);
  }

  function isFavorite(trailId) {
    return getFavorites().includes(trailId);
  }

  function getRecent() {
    return get(KEYS.RECENT, []);
  }

  function addRecent(trailId) {
    let recent = getRecent();
    recent = recent.filter(id => id !== trailId);
    recent.unshift(trailId);
    if (recent.length > 10) recent = recent.slice(0, 10);
    set(KEYS.RECENT, recent);
    return recent;
  }

  function getDarkMode() {
    const stored = get(KEYS.DARK_MODE);
    if (stored !== null) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function setDarkMode(enabled) {
    set(KEYS.DARK_MODE, enabled);
    document.documentElement.setAttribute('data-theme', enabled ? 'dark' : 'light');
  }

  function getLastTrail() {
    return get(KEYS.LAST_TRAIL, null);
  }

  function setLastTrail(trailId) {
    set(KEYS.LAST_TRAIL, trailId);
  }

  function getWeatherCache() {
    return get(KEYS.WEATHER_CACHE, {});
  }

  function setWeatherCache(locationKey, data) {
    const cache = getWeatherCache();
    cache[locationKey] = {
      data,
      timestamp: Date.now()
    };
    set(KEYS.WEATHER_CACHE, cache);
  }

  function getCachedWeather(locationKey, maxAge = 30 * 60 * 1000) {
    const cache = getWeatherCache();
    const entry = cache[locationKey];
    if (!entry) return null;
    if (Date.now() - entry.timestamp > maxAge) return null;
    return entry.data;
  }

  function getUserPrefs() {
    return get(KEYS.USER_PREFS, DEFAULT_PREFS);
  }

  function setUserPrefs(prefs) {
    const current = getUserPrefs();
    set(KEYS.USER_PREFS, { ...current, ...prefs });
  }

  function clearAll() {
    Object.values(KEYS).forEach(key => remove(key));
  }

  return {
    get,
    set,
    remove,
    getFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    getRecent,
    addRecent,
    getDarkMode,
    setDarkMode,
    getLastTrail,
    setLastTrail,
    getWeatherCache,
    setWeatherCache,
    getCachedWeather,
    getUserPrefs,
    setUserPrefs,
    clearAll,
    KEYS
  };
})();