// -----------------------------------------------------------------------------
// Device type: DOG (one Whistle / Fi collar).
//
// Gladys devices are created from the pets of the Whistle account, so there is
// no fixed blueprint: one device per pet, keyed on the pet id Whistle gives
// (never the name, which the owner can change). External ids are forever.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'dog';

// Feature keys, kept in one place so discovery and publication agree.
export const FEATURE = { BATTERY: 'battery', AT_HOME: 'at-home', POSITION: 'position' };

export function deviceExternalId(gladys, petId) {
  return gladys.externalIds(DEVICE_TYPE, petId).device;
}

/** Discovery payload of one dog. */
export function buildDevice(gladys, pet) {
  const ids = gladys.externalIds(DEVICE_TYPE, pet.id);
  return {
    name: pet.name,
    external_id: ids.device,
    // The Whistle cloud is read once for every dog: the user's refresh
    // interval is applied by the poller (src/pets.js), not by this frequency.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Collar battery',
        external_id: ids.feature(FEATURE.BATTERY),
        category: DEVICE_FEATURE_CATEGORIES.BATTERY,
        type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'At home',
        external_id: ids.feature(FEATURE.AT_HOME),
        category: DEVICE_FEATURE_CATEGORIES.PRESENCE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'GPS position',
        external_id: ids.feature(FEATURE.POSITION),
        category: DEVICE_FEATURE_CATEGORIES.TEXT,
        type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
        min: 0,
        max: 0,
        read_only: true,
        has_feedback: false,
        keep_history: false,
      },
    ],
  };
}

/** The states to publish for a dog (only the values Whistle gave). */
export function buildStates(gladys, pet) {
  const ids = gladys.externalIds(DEVICE_TYPE, pet.id);
  const states = [];
  if (pet.battery !== null) {
    states.push({ device_feature_external_id: ids.feature(FEATURE.BATTERY), state: pet.battery });
  }
  if (pet.atHome !== null) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.AT_HOME),
      state: pet.atHome ? 1 : 0,
    });
  }
  if (pet.latitude !== null && pet.longitude !== null) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.POSITION),
      text: `${pet.latitude.toFixed(5)}, ${pet.longitude.toFixed(5)}`,
    });
  }
  return states;
}
