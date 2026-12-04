// -----------------------------------------------------------------------------
// Whistle / Fi cloud client (the service behind the Home Assistant "Whistle"
// integration). It uses the same private web API as the Whistle mobile app:
// there is no public documentation, so every field is read defensively.
//
//   POST /api/login  { email, password }  -> { auth_token }
//   GET  /api/pets   (Bearer auth_token)  -> { pets: [ { id, name, device, last_location } ] }
//
// Secrets: the password and the token are never logged.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://app.whistle.com';
const ACCEPT = 'application/vnd.whistle.com.v4+json';
const REQUEST_TIMEOUT_MS = 20_000;

export class WhistleAuthError extends Error {
  constructor(message = 'Whistle refused the credentials') {
    super(message);
    this.name = 'WhistleAuthError';
  }
}

/** Great-circle distance in meters between two coordinates (haversine). */
export function distanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

const finiteOrNull = (value) =>
  Number.isFinite(Number(value)) && value !== null ? Number(value) : null;

/**
 * Turn one raw pet of the API into what the integration works with.
 * `platformId` is the pet id given by Whistle: stable, never the name.
 */
export function normalizePet(raw, config) {
  const location = raw.last_location ?? {};
  const latitude = finiteOrNull(location.latitude);
  const longitude = finiteOrNull(location.longitude);
  const battery = finiteOrNull(raw.device?.battery_level);
  let distance = null;
  let atHome = null;
  if (
    latitude !== null &&
    longitude !== null &&
    config.home_latitude !== null &&
    config.home_longitude !== null
  ) {
    distance = Math.round(
      distanceMeters(latitude, longitude, config.home_latitude, config.home_longitude),
    );
    atHome = distance <= config.home_radius;
  }
  return {
    id: String(raw.id),
    name: String(raw.name ?? `Dog ${raw.id}`),
    battery: battery === null ? null : Math.max(0, Math.min(100, Math.round(battery))),
    latitude,
    longitude,
    locatedAt: typeof location.timestamp === 'string' ? location.timestamp : null,
    distance,
    atHome,
  };
}

/**
 * Create a client. `fetchImpl` is injectable so the tests never touch the
 * network.
 */
export function createWhistleClient({ fetchImpl = globalThis.fetch } = {}) {
  let token = null;
  let tokenOwner = null;

  async function request(path, { method = 'GET', body, auth } = {}) {
    const headers = { Accept: ACCEPT, 'Content-Type': 'application/json' };
    if (auth) {
      headers.Authorization = `Bearer ${auth}`;
    }
    const response = await fetchImpl(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 401 || response.status === 403) {
      throw new WhistleAuthError();
    }
    if (!response.ok) {
      throw new Error(`Whistle answered HTTP ${response.status}`);
    }
    return response.json();
  }

  async function login(config) {
    const data = await request('/api/login', {
      method: 'POST',
      body: { email: config.email, password: config.password },
    });
    if (!data?.auth_token) {
      throw new WhistleAuthError('Whistle sent no token');
    }
    token = data.auth_token;
    tokenOwner = config.email;
  }

  return {
    /** Forget the session (credentials changed). */
    reset() {
      token = null;
      tokenOwner = null;
    },

    /** Resolve the pets of the account, normalized. */
    async fetchPets(config) {
      if (token === null || tokenOwner !== config.email) {
        await login(config);
      }
      let data;
      try {
        data = await request('/api/pets', { auth: token });
      } catch (err) {
        if (!(err instanceof WhistleAuthError)) {
          throw err;
        }
        // Expired token: log in once more, a second refusal is final.
        await login(config);
        data = await request('/api/pets', { auth: token });
      }
      const pets = Array.isArray(data?.pets) ? data.pets : [];
      return pets.filter((pet) => pet?.id !== undefined).map((pet) => normalizePet(pet, config));
    },
  };
}
