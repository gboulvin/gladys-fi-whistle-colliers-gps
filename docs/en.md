# Fi / Whistle (colliers GPS)

Track your dogs' GPS collars (Fi / Whistle) in Gladys: location, home presence and collar battery.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Fi / Whistle (colliers GPS)** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the e-mail and password of your Whistle / Fi app account (the service is read from the Whistle cloud, an internet connection is required). Optionally give the latitude and longitude of your home and a radius in meters: a dog closer than that counts as at home. Set the low battery threshold and the refresh interval (one minute minimum), save, then press **Test the connection**.

## Usage

Press **Scan** in Gladys: one device per dog is found. Each has three features: collar battery (%), at home (presence, needs the home position) and GPS position (text `latitude, longitude`). The values are refreshed at the chosen interval.

## Scenes and dashboards

**Triggers**: _Dog left home_, _Dog back home_ and _Collar battery low_ (fired once per change, never on the first read after a start; variables `dog_name`, and `battery` for the last one).

**Actions**: _Refresh the dogs now_ (output `dogs`) and _Check a dog_ (outputs `at_home`, `battery`, `distance` in meters).

**Widget** _Dogs_: where each dog is and its battery, with a refresh button.

## Good to know

The integration uses the private web API of the Whistle app, which is not documented and may change without notice. The password is stored by Gladys and never written to the logs. Only the cloud is used: there is no local mode.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/issues).
