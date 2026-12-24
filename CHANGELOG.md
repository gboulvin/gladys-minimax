# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Added

- First version of the MiniMax integration, created from the Gladys JavaScript template.
- MiniMax AI provider (`type: "ai"`, cloud): Gladys chat, intent routing, scenes and weekly digest can run on MiniMax models. Settings: API key, region, model, fast model, temperature, timeout; "Test the connection" action.
- Documentation in English, French, German and Spanish, and a cover image.

### Changed

- The SDK is already at its latest version (0.16.1): no upgrade needed.

### Fixed

- Manifest: the `model` and `fast_model` settings use the `string` type (`text` is not a valid `config_schema` type), which the store check rejected.

### Removed

- The template demo code (devices, weather driver, scene triggers/actions, widgets).

[Unreleased]: https://github.com/gboulvin/gladys-minimax/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-minimax/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-minimax/releases/tag/v1.1.0
