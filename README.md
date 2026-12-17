# MiniMax

Use MiniMax models as the AI provider of Gladys Assistant (chat, intent routing, scenes). Cloud, API key required.

_Utilisez les modèles MiniMax comme fournisseur d'IA de Gladys Assistant._

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-minimax/issues).

## Install

From Gladys: **Integrations** → external integrations store → **MiniMax** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-minimax · Open in a codespace: https://codespaces.new/gboulvin/gladys-minimax

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-minimax:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
