/**
 * Google Maps JavaScript API Loader & Helpers
 * Strictly uses VITE_GOOGLE_MAPS_API_KEY from environment configuration.
 */

let loadPromise = null;
let authFailed = false;

export const getGoogleMapsApiKey = () => {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  return typeof key === 'string' ? key.trim() : '';
};

export const isGoogleMapsConfigured = () => {
  return Boolean(getGoogleMapsApiKey()) && !authFailed;
};

export const loadGoogleMaps = () => {
  const apiKey = getGoogleMapsApiKey();

  if (!apiKey) {
    return Promise.reject(
      new Error('Google Maps API key (VITE_GOOGLE_MAPS_API_KEY) is not configured.')
    );
  }

  if (authFailed) {
    return Promise.reject(
      new Error('Google Maps authentication failed. Verify API key, billing, and HTTP referrer restrictions.')
    );
  }

  if (typeof window !== 'undefined' && window.google && window.google.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    const previousAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      authFailed = true;
      loadPromise = null;
      if (typeof previousAuthFailure === 'function') {
        previousAuthFailure();
      }
      reject(
        new Error(
          'Google Maps rejected the API key (billing not enabled, Maps JavaScript API disabled, or domain restricted).'
        )
      );
    };

    const existingScript = document.querySelector('script[data-levora-gmaps="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.google?.maps) resolve(window.google.maps);
      });
      existingScript.addEventListener('error', () => {
        loadPromise = null;
        reject(new Error('Failed to load Google Maps JavaScript API script.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.setAttribute('data-levora-gmaps', 'true');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (authFailed) return;
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        loadPromise = null;
        reject(new Error('Google Maps SDK loaded without window.google.maps object.'));
      }
    };

    script.onerror = () => {
      loadPromise = null;
      reject(new Error('Network error while loading Google Maps JavaScript API.'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
};

export const buildPropertyNavigationUrl = (property) => {
  const coords = property?.location?.coordinates;
  if (coords && typeof coords.latitude === 'number' && typeof coords.longitude === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${coords.latitude},${coords.longitude}`;
  }
  const addressParts = [
    property?.location?.address,
    property?.location?.locality,
    property?.location?.city,
    property?.location?.state,
  ]
    .filter(Boolean)
    .join(', ');
  if (addressParts) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressParts)}`;
  }
  return null;
};
