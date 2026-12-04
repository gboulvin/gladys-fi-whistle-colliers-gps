import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { deviceExternalId } from '../src/devices/dog.js';
import { createTracker, TRIGGERS } from '../src/pets.js';
import { createWhistleClient } from '../src/whistle.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { DOGS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { FAR, config, fakeFetch, manifest, rawPet } from './helpers.js';

function setup(pets = [rawPet()]) {
  const state = { pets };
  const { fetchImpl } = fakeFetch(state);
  const tracker = createTracker({ client: createWhistleClient({ fetchImpl }) });
  return { state, tracker, gladys: createFakeGladys() };
}

const keysOf = (list) => (list ?? []).map((entry) => entry.key);
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);

test('Gladys accepts the discovery payload, one device per dog', async () => {
  const { tracker, gladys } = setup([rawPet(), rawPet({ id: 7, name: 'Luna' })]);
  const pets = await tracker.fetchPets(config);
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, pets));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', async () => {
  const { tracker, gladys } = setup();
  const devices = buildDiscoveredDevices(gladys, await tracker.fetchPets(config));
  for (const feature of devices.flatMap((device) => device.features)) {
    assert.ok(feature.name, 'name');
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), 'min/max');
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id depends on the pet id, not on its name', () => {
  const gladys = createFakeGladys();
  const [a] = buildDiscoveredDevices(gladys, [{ id: '1', name: 'Rex' }]);
  const [b] = buildDiscoveredDevices(gladys, [{ id: '1', name: 'Renamed' }]);
  assert.equal(a.external_id, b.external_id);
});

test('refresh publishes battery, presence and position', async () => {
  const { tracker, gladys } = setup();
  await tracker.refresh(gladys, config);
  const states = gladys.fake.states;
  assert.equal(states.length, 3);
  assert.ok(states.some((s) => s.state === 80));
  assert.ok(states.some((s) => s.state === 1));
  assert.ok(states.some((s) => s.text === '48.85660, 2.35220'));
});

test('left home, back home and low battery fire once per transition, never on the first read', async () => {
  const { tracker, gladys, state } = setup();
  const fired = () => gladys.fake.sceneEvents.map((e) => e.key);
  await tracker.refresh(gladys, config);
  assert.deepEqual(fired(), [], 'first read: no event');

  state.pets = [rawPet({ last_location: FAR })];
  await tracker.refresh(gladys, config);
  await tracker.refresh(gladys, config);
  assert.deepEqual(fired(), [TRIGGERS.LEFT_HOME], 'once, not on every read');

  state.pets = [rawPet({ device: { battery_level: 15 } })];
  await tracker.refresh(gladys, config);
  assert.deepEqual(fired(), [TRIGGERS.LEFT_HOME, TRIGGERS.ARRIVED_HOME, TRIGGERS.BATTERY_LOW]);
  await tracker.refresh(gladys, config);
  assert.equal(fired().length, 3, 'a battery staying low is not a new alert');
});

test('scene event data only carries declared keys', async () => {
  const { tracker, gladys, state } = setup();
  await tracker.refresh(gladys, config);
  state.pets = [rawPet({ last_location: FAR, device: { battery_level: 5 } })];
  await tracker.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = declaration('scene_triggers', key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [name, value] of Object.entries(data)) {
      assert.ok(declared.includes(name), `${key}: data.${name} is not declared`);
      assert.ok(typeof value !== 'object');
    }
    assert.equal(data.device, deviceExternalId(gladys, '4242'));
  }
});

test('refreshIfDue honours the poll frequency', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { tracker, gladys } = setup();
  const cfg = { ...config, poll_frequency: 300 };
  assert.equal(await tracker.refreshIfDue(gladys, cfg), true);
  t.mock.timers.tick(240_000);
  assert.equal(await tracker.refreshIfDue(gladys, cfg), false);
  t.mock.timers.tick(30_000);
  assert.equal(await tracker.refreshIfDue(gladys, cfg), true, 'within the tolerance');
});

test('refresh_locations returns the declared outputs', async () => {
  const { tracker, gladys } = setup();
  const outputs = await SCENE_ACTIONS.refresh_locations(gladys, { tracker, config });
  assert.deepEqual(outputs, { dogs: 1 });
  const declared = keysOf(declaration('scene_actions', 'refresh_locations').outputs);
  assert.deepEqual(Object.keys(outputs), declared);
});

test('check_dog returns the status of the chosen dog, and fails on an unknown one', async () => {
  const { tracker, gladys } = setup([rawPet({ last_location: FAR })]);
  const outputs = await SCENE_ACTIONS.check_dog(gladys, {
    fields: { device: deviceExternalId(gladys, '4242') },
    tracker,
    config,
  });
  assert.equal(outputs.at_home, false);
  assert.equal(outputs.battery, 80);
  assert.ok(outputs.distance > 1000);
  const declared = keysOf(declaration('scene_actions', 'check_dog').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
  await assert.rejects(
    SCENE_ACTIONS.check_dog(gladys, { fields: { device: 'nope' }, tracker, config }),
    /Unknown dog/,
  );
});

test('the widget is valid with and without dogs, and its button refreshes', async () => {
  const { tracker, gladys } = setup([rawPet(), rawPet({ id: 9, device: { battery_level: 10 } })]);
  const widget = WIDGETS[DOGS_WIDGET];
  const request = { settings: {}, language: 'en', units: 'metric', tracker, config };
  const empty = await widget.get(gladys, request);
  assert.deepEqual(validateWidgetContent(empty), []);

  const message = await widget.action(gladys, {
    actionKey: 'refresh',
    params: {},
    tracker,
    config,
  });
  assert.ok(message.en && message.en.length <= 200);
  const filled = await widget.get(gladys, request);
  assert.deepEqual(validateWidgetContent(filled), []);
  const status = filled.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, 2);
  assert.equal(status.items[1].color, 'danger', 'low battery stands out');
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, tracker, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
