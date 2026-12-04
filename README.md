# Fi / Whistle (colliers GPS)

GPS collar location and battery for your dogs (Fi / Whistle).

_Cloud integration: one device per dog, with presence, battery and GPS position._

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/issues).

## Install

From Gladys: **Integrations** → external integrations store → **Fi / Whistle (colliers GPS)** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-fi-whistle-colliers-gps · Open in a codespace: https://codespaces.new/gboulvin/gladys-fi-whistle-colliers-gps

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-fi-whistle-colliers-gps:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
