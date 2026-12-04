// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the received
// object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  // Distance (meters) under which a dog counts as "at home".
  home_radius: 100,
  // Battery level (%) at which the `battery_low` trigger fires.
  battery_alert: 20,
  // Seconds between two reads of the Whistle cloud. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see src/pets.js).
  poll_frequency: 300,
};

// A coordinate left empty must stay "unset", never become 0 (Gulf of Guinea).
function optionalNumber(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    password: typeof raw.password === 'string' ? raw.password : '',
    home_latitude: optionalNumber(raw.home_latitude),
    home_longitude: optionalNumber(raw.home_longitude),
    // Config may arrive as strings from a form.
    home_radius: Number(raw.home_radius ?? DEFAULT_CONFIG.home_radius),
    battery_alert: Number(raw.battery_alert ?? DEFAULT_CONFIG.battery_alert),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}

/** True when the Whistle account credentials are filled in. */
export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}

/** True when the user gave the position of the home. */
export function hasHome(config) {
  return config.home_latitude !== null && config.home_longitude !== null;
}
