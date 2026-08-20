const GPS = (function() {
  let watchId = null;
  let trackingStartTime = null;
  let lastPosition = null;
  let positions = [];
  let isActive = false;

  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  function getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => reject(error),
        options
      );
    });
  }

  function startTracking(onPositionUpdate, onError) {
    if (isActive) return Promise.resolve();

    if (!navigator.geolocation) {
      return Promise.reject(new Error('Geolocation is not supported'));
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          trackingStartTime = Date.now();
          lastPosition = position;
          positions = [position];

          watchId = navigator.geolocation.watchPosition(
            (pos) => handlePositionUpdate(pos, onPositionUpdate),
            (err) => handleError(err, onError),
            options
          );

          isActive = true;
          updateTrackingUI(true);
          resolve();
        },
        (error) => {
          handleError(error, onError);
          reject(error);
        },
        options
      );
    });
  }

  function handlePositionUpdate(position, callback) {
    lastPosition = position;
    positions.push(position);

    if (positions.length > 1000) {
      positions = positions.slice(-500);
    }

    const stats = calculateStats();
    if (callback) callback(position, stats);

    if (window.MapModule && window.MapModule.showUserLocation) {
      window.MapModule.showUserLocation(
        position.coords.latitude,
        position.coords.longitude,
        position.coords.accuracy
      );
    }

    if (window.MapModule && window.MapModule.updateTrackingStats) {
      window.MapModule.updateTrackingStats(stats);
    }

    if (window.MapModule && window.MapModule.updateTrailProgress) {
      const trail = window.MapModule.getSelectedTrail();
      if (trail) {
        window.MapModule.updateTrailProgress(trail, position.coords.latitude, position.coords.longitude);
      }
    }
  }

  function handleError(error, callback) {
    let message = 'GPS error';
    switch (error.code) {
      case error.PERMISSION_DENIED:
        message = 'Location permission denied. Please enable location access in browser settings.';
        break;
      case error.POSITION_UNAVAILABLE:
        message = 'Location unavailable. GPS signal may be weak or obstructed.';
        break;
      case error.TIMEOUT:
        message = 'Location request timed out. Please try again.';
        break;
    }
    if (callback) callback(message);
    UI.showToast(message, 'error');
  }

  function calculateStats() {
    if (positions.length < 2 || !trackingStartTime) {
      return {
        distance: 0,
        duration: 0,
        currentSpeed: 0,
        avgSpeed: 0
      };
    }

    let totalDistance = 0;
    for (let i = 1; i < positions.length; i++) {
      totalDistance += haversine(
        { lat: positions[i - 1].coords.latitude, lng: positions[i - 1].coords.longitude },
        { lat: positions[i].coords.latitude, lng: positions[i].coords.longitude }
      );
    }

    const duration = Date.now() - trackingStartTime;
    const hours = duration / 3600000;
    const avgSpeed = hours > 0 ? totalDistance / hours : 0;

    let currentSpeed = 0;
    if (positions.length >= 2) {
      const last = positions[positions.length - 1];
      const prev = positions[positions.length - 2];
      const dt = (last.timestamp - prev.timestamp) / 1000 / 3600;
      if (dt > 0) {
        const d = haversine(
          { lat: prev.coords.latitude, lng: prev.coords.longitude },
          { lat: last.coords.latitude, lng: last.coords.longitude }
        );
        currentSpeed = d / dt;
      }
    }

    return {
      distance: totalDistance,
      duration,
      currentSpeed,
      avgSpeed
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

  function stopTracking() {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    isActive = false;
    trackingStartTime = null;
    lastPosition = null;
    positions = [];
    updateTrackingUI(false);

    const gpsPanel = document.getElementById('gpsPanel');
    if (gpsPanel) gpsPanel.hidden = true;

    if (window.MapModule && window.MapModule.getMainMap) {
      const map = window.MapModule.getMainMap();
      if (map && window.MapModule.userMarker) {
        map.removeLayer(window.MapModule.userMarker);
        window.MapModule.userMarker = null;
      }
      if (map && window.MapModule.userAccuracyCircle) {
        map.removeLayer(window.MapModule.userAccuracyCircle);
        window.MapModule.userAccuracyCircle = null;
      }
    }
  }

  function updateTrackingUI(tracking) {
    const startBtn = document.getElementById('startTrackingBtn');
    const stopBtn = document.getElementById('stopTrackingBtn');
    const cmdStartBtn = document.getElementById('cmdStartTracking');
    const modalStartBtn = document.getElementById('modalStartTracking');

    [startBtn, cmdStartBtn, modalStartBtn].forEach(btn => {
      if (btn) {
        btn.disabled = tracking;
        btn.textContent = tracking ? 'Tracking...' : 'Start Tracking';
      }
    });
    if (stopBtn) stopBtn.hidden = !tracking;
  }

  function isTracking() {
    return isActive;
  }

  function getLastPosition() {
    return lastPosition;
  }

  function getPositions() {
    return [...positions];
  }

  function getTrackingDuration() {
    if (!trackingStartTime) return 0;
    return Date.now() - trackingStartTime;
  }

  return {
    getCurrentPosition,
    startTracking,
    stopTracking,
    isTracking,
    getLastPosition,
    getPositions,
    getTrackingDuration,
    calculateStats,
    haversine
  };
})();