import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, hasCredentials, hasHome } from '../src/config.js';

test('normalizeConfig applies the defaults and leaves home and credentials unset', () => {
  const config = normalizeConfig();
  assert.equal(config.home_radius, DEFAULT_CONFIG.home_radius);
  assert.equal(config.home_latitude, null);
  assert.equal(hasCredentials(config), false);
  assert.equal(hasHome(config), false);
});

test('normalizeConfig coerces numeric strings and keeps an empty coordinate unset', () => {
  const config = normalizeConfig({
    email: ' a@b.fr ',
    password: 'x',
    home_latitude: '48.8',
    home_longitude: '',
    poll_frequency: '600',
  });
  assert.equal(config.email, 'a@b.fr');
  assert.equal(config.home_latitude, 48.8);
  assert.equal(config.home_longitude, null);
  assert.equal(config.poll_frequency, 600);
  assert.equal(hasCredentials(config), true);
  assert.equal(hasHome(config), false);
});
