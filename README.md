# Colors for Folders Files and Tabs

[![CI status on main](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/actions/workflows/ci.yml)
[![Release workflow status](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/actions/workflows/release.yml/badge.svg)](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/actions/workflows/release.yml)
[![Latest release](https://img.shields.io/github/v/release/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs)](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Make projects and sections of your vault easier to spot with folder colors.
Choose a color for a folder, and its files and subfolders follow along. Give any
subfolder its own color whenever you want it to stand out.

Use the built-in palette or create your own colors. Choose where they appear:
folder and file icons, tab icons, or names in the file explorer. Everything stays
local, and your notes remain untouched.

**Available for desktop Obsidian 1.14.4 or later.**

## Installation

Find the plugin in the [Obsidian community directory](https://community.obsidian.md/plugins/colors-for-folders-files-and-tabs),
or install it from Obsidian:

1. Open **Settings → Community plugins** and turn on community plugins if needed.
2. Select **Browse** and search for **Colors for Folders Files and Tabs**.
3. Select **Install**, then **Enable**.

For updates or manual installation, see the [user guide](docs/USER_GUIDE.md#installation).

## Features

- A named palette with built-in colors, custom hex values and a color picker.
  **Suggest color** offers a named color that stands apart from your palette in
  light and dark.
- Folder colors that flow to files and subfolders, with subtle variations.
- Separate controls for file explorer icons, file explorer names and tab icons.
- Quick access through folder menus, settings and the command palette.
- English and Spanish interface that follows Obsidian's language.
- Saved preferences with recovery guidance if settings cannot be loaded or saved.
- Offline use without accounts, telemetry or changes to your notes.

## See it in use

| Icons only (default)                                                                                                                                                             | Icons and names (optional)                                                                                               | Light appearance                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![File explorer with colored folder and file icons and uncolored names. Client work is purple and its subfolder Website redesign is blue.](assets/images/sidebar_icon_color.png) | ![The same file explorer with folder and file names colored to match their icons.](assets/images/sidebar_full_color.png) | ![The same colored icons and names in light appearance, with darker shades that stay readable on a light background.](assets/images/sidebar_light.png) |

**Names are not colored by default.** Turn on **Color folder and file names** in the
plugin's Appearance section to color them too. Colors adjust for light and dark
appearance, so icons and names stay readable.

File icons in tabs use the same colors. Tab names keep the theme's styling.

![Three tabs: Launch plan with a blue icon, Sourdough bread with an orange icon and Japan 2027 with a pink icon.](assets/images/tabs_color.png)

### Suggested colors

**Suggest color** fills in a name and color that stand apart from your palette.
Select it again for another suggestion, or enter your own.

![Add color dialog after selecting Suggest color, with the name Magenta, hex color #c13ad9 and a preview filled in.](assets/images/add_color.png)

### Settings

Edit the palette, manage folder colors and choose what gets colored in one place.

![Plugin settings with the eight built-in colors, the Add color button and the first folder colors.](assets/images/config_panel_1.png)

The screenshots show version **0.3.1** in Obsidian **1.16.2** with the default theme
and made-up notes. See the [image notes](assets/images/README.md).

## First use

1. Enable the installed plugin in **Settings → Community plugins**.
2. Open a folder's context menu and choose **Set folder color…**.
3. Select a named color and choose **Apply**.

![Right-click menu of the Client work folder, with Set folder color highlighted above Use inherited color.](assets/images/folder_right_click.png)

Choose **Use inherited color** to remove a folder's own color. Manage colors in
**Settings → Colors for Folders Files and Tabs → Palette**, or run **Manage palette**
from the command palette. See the [user guide](docs/USER_GUIDE.md) for inheritance,
appearance preferences and settings recovery.

## Windows Narrator compatibility

Use **Tab** to focus an Appearance switch and **Space** to toggle it. With Windows
Narrator enabled, first disable **Scan Mode** using **Caps Lock + Space**.
The maintainer verified this workflow in Obsidian **1.14.4**; the Narrator version
was not recorded. See [accessibility](docs/ACCESSIBILITY.md) for verification scope
and reporting guidance.

## Support and limitations

Verification covers the recorded Windows workflows. Current-build validation on
Linux/macOS and other themes is pending; mobile support and automated E2E tests
are future work. Unsupported surfaces keep native colors. Tracked pop-out cleanup
passed, but an earlier observation of two retained closed documents has no
established owner. See [testing](docs/TESTING.md#recorded-evidence-and-limitations).

Report ordinary bugs through the repository's issue forms. Report suspected
vulnerabilities privately using [SECURITY.md](SECURITY.md).

## Development and contribution

[Development](docs/DEVELOPMENT.md) covers setup and deployment.
[Releases](docs/RELEASE.md) covers release automation, configuration and recovery.
Use mise with Node **24.21.0**, pnpm **12.22.0** and the committed TypeScript **6.0.3**
pin. The full local check is:

```bash
mise exec -- pnpm run check
```

Start with [CONTRIBUTING.md](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md)
and [testing](docs/TESTING.md). See the [changelog](CHANGELOG.md) for release history.

## Support development

If this plugin is useful to you, you can support its development on Ko-fi.
Donations are optional.

[![Support on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/J7M828OH4E)

## License and provenance

[MIT](LICENSE). Contributors retain ownership of their work. This project began
with the official [Obsidian sample plugin](https://github.com/obsidianmd/obsidian-sample-plugin);
the original license and attribution are preserved in [NOTICE](NOTICE).
