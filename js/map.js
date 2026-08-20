const MapModule = (function() {
  let mainMap = null;
  let modalMap = null;
  let commandMap = null;
  let trailLayer = null;
  let markerLayer = null;
  let userMarker = null;
  let userAccuracyCircle = null;
  let selectedTrail = null;
  let bangladeshBounds = [[20.5, 88.0], [26.7, 92.8]];

  const MARKER_ICONS = {
    start: { color: '#27AE60', label: 'S' },
    destination: { color: '#C0392B', label: 'D' },
    waterfall: { color: '#3498DB', label: 'W' },
    lake: { color: '#2980B9', label: 'L' },
    viewpoint: { color: '#9B59B6', label: 'V' },
    village: { color: '#F39C12', label: 'V' },
    rest: { color: '#27AE60', label: 'R' },
    danger: { color: '#C0392B', label: '!' },
    user: { color: '#D6B36A', label: '📍' }
  };

  function createCustomIcon(type, isUser = false) {
    const config = MARKER_ICONS[type] || MARKER_ICONS.start;
    const size = isUser ? 36 : 32;
    const html = isUser
      ? `<div class="custom-marker custom-marker--user" style="width:${size}px;height:${size}px;font-size:14px;">${config.label}</div>`
      : `<div class="custom-marker custom-marker--${type}" style="width:${size}px;height:${size}px;font-size:10px;">${config.label}</div>`;

    return L.divIcon({
      html,
      className: 'custom-div-icon',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  }

  function initMainMap() {
    const mapEl = document.getElementById('map');
    if (!mapEl || mainMap) return mainMap;

    mainMap = L.map('map', {
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true
    }).setView([23.6850, 90.3563], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mainMap);

    mainMap.fitBounds(bangladeshBounds);

    trailLayer = L.layerGroup().addTo(mainMap);
    markerLayer = L.layerGroup().addTo(mainMap);

    mainMap.on('click', (e) => {
      if (window.GPS && window.GPS.isTracking()) return;
      const lat = e.latlng.lat.toFixed(6);
      const lng = e.latlng.lng.toFixed(6);
      UI.showToast(`Map clicked: ${lat}, ${lng}`, 'info');
    });

    populateTrailSelect();
    addAllTrailMarkers();

    return mainMap;
  }

  function initModalMap(container, trail) {
    if (!container) return;
    container.innerHTML = '';

    const mapDiv = document.createElement('div');
    mapDiv.style.width = '100%';
    mapDiv.style.height = '100%';
    container.appendChild(mapDiv);

    modalMap = L.map(mapDiv, {
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true
    }).setView([trail.latitude, trail.longitude], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(modalMap);

    addTrailToMap(modalMap, trail);
    modalMap.invalidateSize();
    return modalMap;
  }

  function initCommandMap() {
    const mapEl = document.getElementById('commandMap');
    if (!mapEl || commandMap) return commandMap;

    commandMap = L.map('commandMap', {
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true
    }).setView([23.6850, 90.3563], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(commandMap);

    commandMap.fitBounds(bangladeshBounds);
    commandMap.invalidateSize();
    return commandMap;
  }

  function populateTrailSelect() {
    const select = document.getElementById('mapTrailSelect');
    const weatherSelect = document.getElementById('weatherTrailSelect');
    if (!select || !Trails.getAll) return;

    const trails = Trails.getAll();
    const options = trails.map(t => `<option value="${t.id}">${t.name} (${t.district})</option>`).join('');

    select.innerHTML = '<option value="">Select a trail to view on map</option>' + options;
    if (weatherSelect) {
      weatherSelect.innerHTML = '<option value="">Select a trail</option>' + options;
    }

    select.addEventListener('change', (e) => {
      const trailId = e.target.value;
      if (trailId) {
        const trail = Trails.getById(trailId);
        if (trail) showTrailOnMap(trail);
      } else {
        clearTrailFromMap();
      }
    });
  }

  function addAllTrailMarkers() {
    if (!mainMap || !markerLayer) return;

    const trails = Trails.getAll();
    trails.forEach(trail => {
      const marker = L.marker([trail.latitude, trail.longitude], {
        icon: createCustomIcon('destination')
      }).bindPopup(`
        <strong>${trail.name}</strong><br>
        ${trail.district}, ${trail.division}<br>
        ${trail.difficulty} • ${trail.distance}<br>
        <button class="btn btn--primary btn--sm" onclick="MapModule.showTrailOnMap('${trail.id}')">View Trail</button>
      `);
      markerLayer.addLayer(marker);
    });
  }

  function showTrailOnMap(trail) {
    if (!mainMap) return;
    selectedTrail = trail;
    clearTrailFromMap();
    addTrailToMap(mainMap, trail);
    updateMapInfo(trail);
    mainMap.fitBounds(getTrailBounds(trail), { padding: [50, 50] });
  }

  function addTrailToMap(map, trail) {
    const layerGroup = L.layerGroup();

    if (trail.coordinates && trail.coordinates.length > 1) {
      const latlngs = trail.coordinates.map(c => [c[0], c[1]]);
      const polyline = L.polyline(latlngs, {
        className: 'trail-polyline',
        weight: 4,
        color: '#12372A',
        opacity: 0.8,
        lineCap: 'round',
        lineJoin: 'round'
      });
      layerGroup.addLayer(polyline);
    }

    if (trail.landmarks && trail.landmarks.length > 0) {
      trail.landmarks.forEach(landmark => {
        const marker = L.marker([landmark.lat, landmark.lon], {
          icon: createCustomIcon(landmark.type)
        }).bindPopup(`<strong>${landmark.name}</strong><br>Type: ${landmark.type}`);
        layerGroup.addLayer(marker);
      });
    } else {
      const startMarker = L.marker([trail.latitude, trail.longitude], {
        icon: createCustomIcon('destination')
      }).bindPopup(`<strong>${trail.name}</strong><br>Destination`);
      layerGroup.addLayer(startMarker);
    }

    if (map === mainMap) {
      trailLayer.addLayer(layerGroup);
    } else {
      layerGroup.addTo(map);
    }

    return layerGroup;
  }

  function clearTrailFromMap() {
    if (trailLayer) {
      trailLayer.clearLayers();
    }
    selectedTrail = null;
    updateMapInfo(null);
  }

  function getTrailBounds(trail) {
    const coords = trail.coordinates || [[trail.latitude, trail.longitude]];
    const latlngs = coords.map(c => L.latLng(c[0], c[1]));
    return L.latLngBounds(latlngs);
  }

  function updateMapInfo(trail) {
    const nameEl = document.getElementById('selectedTrailName');
    const distEl = document.getElementById('selectedTrailDistance');
    const diffEl = document.getElementById('selectedTrailDifficulty');

    if (trail) {
      nameEl.textContent = trail.name;
      distEl.textContent = trail.distance;
      diffEl.textContent = trail.difficulty;
    } else {
      nameEl.textContent = 'None';
      distEl.textContent = '—';
      diffEl.textContent = '—';
    }
  }

  function showUserLocation(lat, lng, accuracy) {
    if (!mainMap) return;

    if (userMarker) {
      userMarker.setLatLng([lat, lng]);
    } else {
      userMarker = L.marker([lat, lng], {
        icon: createCustomIcon('user', true),
        zIndexOffset: 1000
      }).addTo(mainMap);
    }

    if (userAccuracyCircle) {
      userAccuracyCircle.setLatLng([lat, lng]).setRadius(accuracy);
    } else if (accuracy > 0) {
      userAccuracyCircle = L.circle([lat, lng], {
        radius: accuracy,
        color: '#D6B36A',
        fillColor: '#D6B36A',
        fillOpacity: 0.15,
        weight: 1,
        dashArray: '5, 5'
      }).addTo(mainMap);
    }

    const gpsPanel = document.getElementById('gpsPanel');
    if (gpsPanel) gpsPanel.hidden = false;

    document.getElementById('gpsLat').textContent = lat.toFixed(6);
    document.getElementById('gpsLon').textContent = lng.toFixed(6);
    document.getElementById('gpsAccuracy').textContent = `±${Math.round(accuracy)} m`;
  }

  function updateTrackingStats(stats) {
    const gpsStats = document.getElementById('gpsStats');
    if (stats && stats.distance > 0) {
      gpsStats.hidden = false;
      document.getElementById('statDistance').textContent = stats.distance.toFixed(2) + ' km';
      document.getElementById('statTime').textContent = formatDuration(stats.duration);
      document.getElementById('statSpeed').textContent = stats.currentSpeed.toFixed(1) + ' km/h';
      document.getElementById('statAvgSpeed').textContent = stats.avgSpeed.toFixed(1) + ' km/h';
    } else {
      gpsStats.hidden = true;
    }
  }

  function updateTrailProgress(trail, userLat, userLng) {
    const progressEl = document.getElementById('trailProgress');
    if (!trail || !trail.coordinates || trail.coordinates.length < 2) {
      progressEl.hidden = true;
      return;
    }

    const trailCoords = trail.coordinates.map(c => ({ lat: c[0], lng: c[1] }));
    const progress = calculateProgress(trailCoords, userLat, userLng);

    progressEl.hidden = false;
    document.getElementById('progressFill').style.width = `${progress.percent}%`;
    document.getElementById('progressCurrent').textContent = `${progress.currentKm.toFixed(1)} km`;
    document.getElementById('progressTotal').textContent = `${progress.totalKm.toFixed(1)} km`;
    document.getElementById('progressPercent').textContent = `${progress.percent}%`;

    const progressBar = progressEl.querySelector('.progress-bar');
    progressBar.setAttribute('aria-valuenow', progress.percent);
  }

  function calculateProgress(trailCoords, userLat, userLng) {
    let totalDist = 0;
    for (let i = 0; i < trailCoords.length - 1; i++) {
      totalDist += haversine(trailCoords[i], trailCoords[i + 1]);
    }

    let minDist = Infinity;
    let closestSegment = 0;
    let distBeforeSegment = 0;

    for (let i = 0; i < trailCoords.length - 1; i++) {
      const d = distanceToSegment(
        { lat: userLat, lng: userLng },
        trailCoords[i],
        trailCoords[i + 1]
      );
      if (d < minDist) {
        minDist = d;
        closestSegment = i;
      }
    }

    for (let i = 0; i < closestSegment; i++) {
      distBeforeSegment += haversine(trailCoords[i], trailCoords[i + 1]);
    }

    const segmentStart = trailCoords[closestSegment];
    const segmentEnd = trailCoords[closestSegment + 1];
    const segmentLength = haversine(segmentStart, segmentEnd);
    const segmentProgress = projectPointOnSegment(
      { lat: userLat, lng: userLng },
      segmentStart,
      segmentEnd
    ) * segmentLength;

    const currentKm = distBeforeSegment + segmentProgress;
    const percent = totalDist > 0 ? Math.min(100, Math.max(0, (currentKm / totalDist) * 100)) : 0;

    return {
      currentKm,
      totalKm: totalDist,
      percent: Math.round(percent)
    };
  }

  function haversine(coord1, coord2) {
    const R = 6371;
    const dLat = toRad(coord2.lat - coord1.lat);
    const dLng = toRad(coord2.lng - coord1.lng);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function toRad(deg) {
    return deg * Math.PI / 180;
  }

  function distanceToSegment(point, segStart, segEnd) {
    return haversine(point, closestPointOnSegment(point, segStart, segEnd));
  }

  function closestPointOnSegment(point, segStart, segEnd) {
    const t = projectPointOnSegment(point, segStart, segEnd);
    return {
      lat: segStart.lat + t * (segEnd.lat - segStart.lat),
      lng: segStart.lng + t * (segEnd.lng - segStart.lng)
    };
  }

  function projectPointOnSegment(point, segStart, segEnd) {
    const dx = segEnd.lng - segStart.lng;
    const dy = segEnd.lat - segStart.lat;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return 0;
    const t = ((point.lng - segStart.lng) * dx + (point.lat - segStart.lat) * dy) / lenSq;
    return Math.max(0, Math.min(1, t));
  }

  function formatDuration(ms) {
    const mins = Math.floor(ms / 60000);
    const hours = Math.floor(mins / 60);
    if (hours > 0) return `${hours}h ${mins % 60}m`;
    return `${mins}m`;
  }

  function centerOnUser() {
    if (mainMap && userMarker) {
      mainMap.setView(userMarker.getLatLng(), 15);
    }
  }

  function centerOnTrail(trail) {
    if (mainMap && trail) {
      mainMap.fitBounds(getTrailBounds(trail), { padding: [50, 50] });
    }
  }

  function getMainMap() {
    return mainMap;
  }

  function getSelectedTrail() {
    return selectedTrail;
  }

  return {
    initMainMap,
    initModalMap,
    initCommandMap,
    showTrailOnMap,
    clearTrailFromMap,
    showUserLocation,
    updateTrackingStats,
    updateTrailProgress,
    centerOnUser,
    centerOnTrail,
    getMainMap,
    getSelectedTrail,
    haversine,
    calculateProgress
  };
})();