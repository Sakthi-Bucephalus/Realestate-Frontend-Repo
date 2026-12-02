/**
 * Explicit Browser Geolocation Utility
 * IMPORTANT: Only invoke inside explicit user click handlers (Check In, Check Out, Pick My Location).
 * Never invoke on page load, mount, or dashboard refresh.
 */

export const captureBrowserGps = (options = {}) => {
  const { enableHighAccuracy = true, timeout = 15000, maximumAge = 0 } = options;

  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject({
        code: 'UNAVAILABLE',
        message: 'GPS geolocation is not supported by this browser or device.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        resolve({
          latitude: Number(latitude.toFixed(7)),
          longitude: Number(longitude.toFixed(7)),
          accuracy: typeof accuracy === 'number' ? Math.round(accuracy) : null,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject({
            code: 'PERMISSION_DENIED',
            message:
              'Location permission was denied. Please enable GPS/location access in your browser settings and retry.',
          });
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          reject({
            code: 'UNAVAILABLE',
            message: 'GPS signal is currently unavailable on this device. Move to an open area and retry.',
          });
        } else if (error.code === error.TIMEOUT) {
          reject({
            code: 'UNAVAILABLE',
            message: 'GPS location request timed out. Please retry.',
          });
        } else {
          reject({
            code: 'UNAVAILABLE',
            message: error.message || 'Unable to retrieve GPS coordinates.',
          });
        }
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge,
      }
    );
  });
};
