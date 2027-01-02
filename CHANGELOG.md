# Changelog

## [0.3.2](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.3.1...0.3.2) (2027-01-02)


### Bug Fixes

* keep the folder color button from shrinking in narrow settings ([#34](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/34)) ([9fc5047](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/9fc50470263d21a983d69b0f2e2061dd3e536940))

## [0.3.1](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.3.0...0.3.1) (2027-01-02)

### Bug Fixes

- keep chosen color names and report lost changes ([#32](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/32)) ([11c5860](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/11c5860ddf09adf48e5738102f6b35a8bc9beb8d))
- use clearer wording in English and Spanish ([#31](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/31)) ([1e5d8f6](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/1e5d8f6c53a6cd623faea354f8c6985fd79287f3))

## [0.3.0](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.2.1...0.3.0) (2027-01-02)

### Features

- add Spanish interface ([#29](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/29)) ([de97af5](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/de97af59e054ffc9dc315d8720e319bfd5a54606))

## [0.2.1](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.2.0...0.2.1) (2027-01-01)

### Bug Fixes

- report color settings that could not be saved ([#24](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/24)) ([f08923e](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/f08923ec8f14fb8c3d3bf01e6d09ac66cad6e18a))

## [0.2.0](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.1.1...0.2.0) (2026-12-25)

### Features

- suggest distinct named colors in Add color ([#19](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/19)) ([737dba9](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/737dba9a9cf464c5e58bc6b4080d93ba4aa5c10e))

## [0.1.1](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/compare/0.1.0...0.1.1) (2026-10-13)

### Bug Fixes

- **review:** address Obsidian findings and attest releases ([#3](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/issues/3)) ([2ce717a](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/commit/2ce717a9185e6de2c258df7a9823bd3eb8e6c7aa))

## 0.1.0 (2026-10-12)

Initial desktop MVP for Obsidian **1.14.4 or later**.

- Named/custom palette, folder assignments and nearest-ancestor inheritance.
- File-type icons, descendant color variations and independent Explorer
  icon/name and tab-icon coloring; name coloring starts disabled.
- Native settings, folder-menu actions and commands for assignment/palette management.
- Validated local persistence, failed-save retry and read-only protection for
  damaged, unreadable or newer-format settings.
- Explorer glyph alignment and measured contrast with native foreground fallback.
- Keyboard controls, named palette actions, focus recovery and the documented
  Windows Narrator Scan Mode workaround.
- User, accessibility and contributor guides; private security/public contribution
  forms and release preparation.

Windows verification is scoped to the recorded workflows. Linux/macOS and other
current-build themes remain untested; mobile and automated E2E are deferred.
See [accessibility](docs/ACCESSIBILITY.md) and [testing](docs/TESTING.md) for limits.

For the release process, see [automatic releases](docs/RELEASE.md#automatic-releases).
