const Trails = (function() {
  let trailsData = null;
  let filteredTrails = null;
  const listeners = new Set();

  function notify() {
    listeners.forEach(cb => cb(filteredTrails));
  }

  function subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }

  async function load() {
    try {
      const response = await fetch('./data/trails.json');
      if (!response.ok) throw new Error('Failed to load trails data');
      const data = await response.json();
      trailsData = data.trails || [];
      filteredTrails = [...trailsData];
      notify();
      return trailsData;
    } catch (error) {
      console.error('Error loading trails:', error);
      trailsData = [];
      filteredTrails = [];
      notify();
      throw error;
    }
  }

  function getAll() {
    return trailsData || [];
  }

  function getFiltered() {
    return filteredTrails || [];
  }

  function getById(id) {
    if (!trailsData) return null;
    return trailsData.find(t => t.id === id) || null;
  }

  function getByIds(ids) {
    if (!trailsData) return [];
    return ids.map(id => getById(id)).filter(Boolean);
  }

  function search(query) {
    if (!query || !query.trim()) {
      filteredTrails = [...(trailsData || [])];
      notify();
      return filteredTrails;
    }

    const q = query.toLowerCase().trim();
    filteredTrails = (trailsData || []).filter(trail => {
      const searchable = [
        trail.name,
        trail.district,
        trail.division,
        trail.description,
        trail.bestSeason
      ].join(' ').toLowerCase();
      return searchable.includes(q);
    });
    notify();
    return filteredTrails;
  }

  function filter(filters) {
    if (!trailsData) return [];

    filteredTrails = trailsData.filter(trail => {
      if (filters.region && trail.district !== filters.region) return false;
      if (filters.difficulty && trail.difficulty !== filters.difficulty) return false;

      if (filters.distance) {
        const distanceKm = parseDistance(trail.distance);
        const [min, max] = filters.distance.split('-').map(Number);
        if (distanceKm < min) return false;
        if (max !== undefined && distanceKm > max) return false;
      }

      if (filters.season && !matchesSeason(trail.bestSeason, filters.season)) return false;

      return true;
    });

    notify();
    return filteredTrails;
  }

  function parseDistance(distanceStr) {
    const match = distanceStr.match(/([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  function matchesSeason(trailSeason, filterSeason) {
    const seasonMap = {
      'Year-round': ['Year-round', 'Nov-Mar', 'Oct-Apr', 'Jun-Oct'],
      'Nov-Mar': ['Nov-Mar', 'Year-round'],
      'Oct-Apr': ['Oct-Apr', 'Year-round'],
      'Jun-Oct': ['Jun-Oct', 'Year-round']
    };
    const validSeasons = seasonMap[filterSeason] || [filterSeason];
    return validSeasons.some(s => trailSeason.includes(s.replace('-', '–')));
  }

  function clearFilters() {
    filteredTrails = [...(trailsData || [])];
    notify();
    return filteredTrails;
  }

  function getRegions() {
    if (!trailsData) return [];
    return [...new Set(trailsData.map(t => t.district))].sort();
  }

  function getDifficulties() {
    return ['Easy', 'Moderate', 'Hard', 'Extreme'];
  }

  function getDistances() {
    return ['0-5', '5-10', '10-20', '20+'];
  }

  function getSeasons() {
    return ['Year-round', 'Nov-Mar', 'Oct-Apr', 'Jun-Oct'];
  }

  function getStats() {
    if (!trailsData) return { total: 0, byDifficulty: {}, byRegion: {} };
    const byDifficulty = {};
    const byRegion = {};
    trailsData.forEach(t => {
      byDifficulty[t.difficulty] = (byDifficulty[t.difficulty] || 0) + 1;
      byRegion[t.district] = (byRegion[t.district] || 0) + 1;
    });
    return {
      total: trailsData.length,
      byDifficulty,
      byRegion
    };
  }

  return {
    load,
    getAll,
    getFiltered,
    getById,
    getByIds,
    search,
    filter,
    clearFilters,
    getRegions,
    getDifficulties,
    getDistances,
    getSeasons,
    getStats,
    subscribe
  };
})();