import { readFile } from 'node:fs/promises';
import { normalizeConfig } from '../src/config.js';

export const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

export const config = normalizeConfig({
  email: 'owner@example.com',
  password: 'secret',
  home_latitude: 48.8566,
  home_longitude: 2.3522,
  home_radius: 100,
});

// Raw pets as the Whistle API sends them (~11 m per 0.0001 degree of latitude).
export function rawPet(overrides = {}) {
  return {
    id: 4242,
    name: 'Rex',
    device: { battery_level: 80 },
    last_location: { latitude: 48.8566, longitude: 2.3522, timestamp: '2026-01-01T10:00:00Z' },
    ...overrides,
  };
}

export const FAR = { latitude: 48.87, longitude: 2.3522 };

/** A fake `fetch` answering the Whistle API; `pets` can be replaced between calls. */
export function fakeFetch(state) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    const path = new URL(url).pathname;
    const json = (status, body) => ({ status, ok: status < 400, json: async () => body });
    if (path === '/api/login') {
      return state.loginStatus && state.loginStatus !== 200
        ? json(state.loginStatus, {})
        : json(200, { auth_token: 'tok' });
    }
    if (path === '/api/pets') {
      return state.petsStatus ? json(state.petsStatus, {}) : json(200, { pets: state.pets });
    }
    return json(404, {});
  };
  return { fetchImpl, calls };
}
