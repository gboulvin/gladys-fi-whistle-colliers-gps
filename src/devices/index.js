// -----------------------------------------------------------------------------
// Device helpers. Devices are not static: one per dog of the Whistle account
// (see ./dog.js). The latest read of the account lives in ../pets.js.
// -----------------------------------------------------------------------------

import { buildDevice } from './dog.js';

/** Discovery payload for Gladys (every dog of the account). */
export function buildDiscoveredDevices(gladys, pets) {
  return pets.map((pet) => buildDevice(gladys, pet));
}
