# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-12-04

### Added

- First version of the Fi / Whistle (colliers GPS) integration, created from the Gladys JavaScript template.
- One device per dog read from the Whistle cloud: collar battery, presence at home (from the home position and radius) and GPS position.
- Scene triggers `dog_left_home`, `dog_arrived_home` and `battery_low`; scene actions `refresh_locations` and `check_dog`; dashboard widget `dogs_status`.
- "Test the connection" action, and manifest texts and documentation in English, French, German and Spanish.

### Changed

- `@gladysassistant/integration-sdk` checked: already at the latest version (0.16.1).

### Removed

- The template demonstration devices, the Open-Meteo weather example, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-fi-whistle-colliers-gps/releases/tag/v1.1.0
