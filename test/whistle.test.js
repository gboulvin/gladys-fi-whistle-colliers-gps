import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createWhistleClient,
  distanceMeters,
  normalizePet,
  WhistleAuthError,
} from '../src/whistle.js';
import { FAR, config, fakeFetch, rawPet } from './helpers.js';

test('distanceMeters is about 111 km per degree of latitude', () => {
  assert.ok(Math.abs(distanceMeters(0, 0, 1, 0) - 111_195) < 200);
  assert.equal(distanceMeters(48, 2, 48, 2), 0);
});

test('normalizePet computes the distance and presence from the home', () => {
  const home = normalizePet(rawPet(), config);
  assert.equal(home.id, '4242');
  assert.equal(home.atHome, true);
  assert.equal(home.battery, 80);
  const away = normalizePet(rawPet({ last_location: FAR }), config);
  assert.equal(away.atHome, false);
  assert.ok(away.distance > 1000);
});

test('normalizePet leaves presence unknown without home or location, and clamps the battery', () => {
  const noHome = normalizePet(rawPet(), { ...config, home_latitude: null });
  assert.equal(noHome.atHome, null);
  assert.equal(noHome.distance, null);
  const noLocation = normalizePet(rawPet({ last_location: null, device: {} }), config);
  assert.equal(noLocation.latitude, null);
  assert.equal(noLocation.battery, null);
  assert.equal(normalizePet(rawPet({ device: { battery_level: 140 } }), config).battery, 100);
});

test('the client logs in once, sends the token, and normalizes the pets', async () => {
  const { fetchImpl, calls } = fakeFetch({ pets: [rawPet()] });
  const client = createWhistleClient({ fetchImpl });
  await client.fetchPets(config);
  const pets = await client.fetchPets(config);
  assert.equal(pets.length, 1);
  assert.equal(calls.filter((c) => c.url.endsWith('/api/login')).length, 1, 'token reused');
  assert.equal(calls.at(-1).options.headers.Authorization, 'Bearer tok');
});

test('a refused login is an auth error', async () => {
  const { fetchImpl } = fakeFetch({ pets: [], loginStatus: 401 });
  await assert.rejects(createWhistleClient({ fetchImpl }).fetchPets(config), WhistleAuthError);
});

test('an expired token triggers one new login, then the refusal is final', async () => {
  const state = { pets: [rawPet()] };
  const { fetchImpl, calls } = fakeFetch(state);
  const client = createWhistleClient({ fetchImpl });
  await client.fetchPets(config);
  state.petsStatus = 401;
  await assert.rejects(client.fetchPets(config), WhistleAuthError);
  assert.equal(calls.filter((c) => c.url.endsWith('/api/login')).length, 2);
});

test('a server error is reported with its status, without credentials', async () => {
  const { fetchImpl } = fakeFetch({ pets: [], petsStatus: 500 });
  await assert.rejects(createWhistleClient({ fetchImpl }).fetchPets(config), (err) => {
    assert.match(err.message, /HTTP 500/);
    assert.ok(!err.message.includes(config.password));
    return true;
  });
});
