const Filters = (function() {
  let currentFilters = {
    region: '',
    difficulty: '',
    distance: '',
    season: ''
  };
  let searchQuery = '';
  const listeners = new Set();

  function notify() {
    listeners.forEach(cb => cb({ filters: currentFilters, search: searchQuery }));
  }

  function subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }

  function init() {
    const searchInputs = document.querySelectorAll('#heroSearch, #trailSearch');
    const regionSelect = document.getElementById('regionFilter');
    const difficultySelect = document.getElementById('difficultyFilter');
    const distanceSelect = document.getElementById('distanceFilter');
    const seasonSelect = document.getElementById('seasonFilter');
    const clearBtn = document.getElementById('clearFiltersBtn');

    searchInputs.forEach(input => {
      input.addEventListener('input', debounce((e) => {
        searchQuery = e.target.value.trim();
        searchInputs.forEach(i => { if (i !== e.target) i.value = searchQuery; });
        notify();
      }, 200));
    });

    regionSelect.addEventListener('change', (e) => {
      currentFilters.region = e.target.value;
      notify();
    });

    difficultySelect.addEventListener('change', (e) => {
      currentFilters.difficulty = e.target.value;
      notify();
    });

    distanceSelect.addEventListener('change', (e) => {
      currentFilters.distance = e.target.value;
      notify();
    });

    seasonSelect.addEventListener('change', (e) => {
      currentFilters.season = e.target.value;
      notify();
    });

    clearBtn.addEventListener('click', () => {
      currentFilters = { region: '', difficulty: '', distance: '', season: '' };
      searchQuery = '';
      searchInputs.forEach(i => i.value = '');
      regionSelect.value = '';
      difficultySelect.value = '';
      distanceSelect.value = '';
      seasonSelect.value = '';
      notify();
    });

    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        clearBtn.click();
      });
    }
  }

  function getFilters() {
    return { ...currentFilters };
  }

  function getSearch() {
    return searchQuery;
  }

  function setFilters(filters) {
    currentFilters = { ...currentFilters, ...filters };
    const regionSelect = document.getElementById('regionFilter');
    const difficultySelect = document.getElementById('difficultyFilter');
    const distanceSelect = document.getElementById('distanceFilter');
    const seasonSelect = document.getElementById('seasonFilter');

    if (filters.region !== undefined) regionSelect.value = filters.region;
    if (filters.difficulty !== undefined) difficultySelect.value = filters.difficulty;
    if (filters.distance !== undefined) distanceSelect.value = filters.distance;
    if (filters.season !== undefined) seasonSelect.value = filters.season;

    notify();
  }

  function setSearch(query) {
    searchQuery = query;
    document.querySelectorAll('#heroSearch, #trailSearch').forEach(input => {
      input.value = query;
    });
    notify();
  }

  function reset() {
    currentFilters = { region: '', difficulty: '', distance: '', season: '' };
    searchQuery = '';
    const searchInputs = document.querySelectorAll('#heroSearch, #trailSearch');
    searchInputs.forEach(i => i.value = '');
    document.getElementById('regionFilter').value = '';
    document.getElementById('difficultyFilter').value = '';
    document.getElementById('distanceFilter').value = '';
    document.getElementById('seasonFilter').value = '';
    notify();
  }

  function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }

  return {
    init,
    subscribe,
    getFilters,
    getSearch,
    setFilters,
    setSearch,
    reset
  };
})();