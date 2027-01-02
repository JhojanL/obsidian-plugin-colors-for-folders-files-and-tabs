# User guide

The plugin colors folder/file icons, optional Explorer names and file-backed tab
icons. A folder's color applies to everything inside it, until a subfolder with its
own color overrides it. It uses local settings and vault path/type metadata; it never reads
or changes note contents.

## Installation

Use desktop Obsidian **1.14.4 or later**.

1. Open **Settings → Community plugins** and turn on community plugins if needed.
2. Select **Browse** and search for **Colors for Folders Files and Tabs**.
3. Select **Install**, then **Enable**.

You can also open the [community listing](https://community.obsidian.md/plugins/colors-for-folders-files-and-tabs)
and select **Add to Obsidian**.

### Updates

Open **Settings → Community plugins** and select **Check for updates**. When an
update is available, select **Update** next to this plugin under **Installed plugins**.
Updates are installed through Obsidian; the plugin has no self-updater.
See [Obsidian's plugin guide](https://obsidian.md/help/community-plugins) for details.

### Manual installation

1. For a published version, download `main.js`, `manifest.json` and `styles.css`
   from the same [GitHub release](https://github.com/JhojanL/obsidian-plugin-colors-for-folders-files-and-tabs/releases).
   Alternatively, follow [development setup](DEVELOPMENT.md#setup), then run
   `mise exec -- pnpm run build` in the checkout.
2. Create `<vault>/.obsidian/plugins/colors-for-folders-files-and-tabs/`, replacing
   `.obsidian` if the vault uses a different configuration directory.
3. Copy only `main.js`, `manifest.json` and `styles.css` into that folder.
   Preserve any existing `data.json` when updating.
4. Open **Settings → Community plugins**, enable community plugins if needed,
   then enable **Colors for Folders Files and Tabs**. Reload the plugin after updates.

For development checks, use the dedicated synthetic **ColorsTest** vault and
[deployment workflow](DEVELOPMENT.md#test-in-windows-obsidian).

## Assign a folder color

Open a folder's context menu and choose **Set folder color…**, select a named
color, then choose **Apply**. **Cancel** or **Escape** discards the assignment
selection. Palette edits made inside the dialog are saved separately.

![Right-click menu of the Client work folder, with Set folder color highlighted above Use inherited color.](../assets/images/folder_right_click.png)

The command **Set folder color…** opens a searchable folder chooser. You can also
use the button in **Settings → Colors for Folders Files and Tabs → Folder colors**.
Assignments apply to non-root folders; files receive their containing folder's color.

### Inheritance and overrides

| Action                                                | Result                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Set `Client work` to Purple                           | Its files and subfolders without their own color use Purple.                    |
| Set `Client work/Website redesign` to Blue            | That subfolder and its files use Blue instead.                                  |
| Choose **Use inherited color** for `Website redesign` | It uses Purple again.                                                           |
| Choose **Use inherited color** for `Client work`      | It has no colored parent, so it and anything that used its color have no color. |

![File explorer where Client work, its Invoices subfolder and Meeting notes are purple, while Website redesign and its two files are blue.](../assets/images/sidebar_full_color.png)

Names are colored in this example. By default, only icons are colored.

Use **Use inherited color** in the folder menu, assignment dialog or Settings
list to clear an explicit assignment. Other descendant overrides remain intact.
The menu action is disabled when the folder has no explicit assignment.

Folder renames/moves update stored assignment paths. Deleting a folder removes
assignments within that branch. The plugin observes those changes; it does not
move or delete folders. A Settings entry marked **Folder not found** can have its
stale assignment cleared.

## Edit the palette

Open the **Palette** section or run **Manage palette** from the command palette.

- **Add color** opens an editor for a name and six-digit hex value such as `#8b6cef`.
  **Suggest color** fills in a color that stands apart from your palette, with a
  matching name such as `Magenta` or `Sky`. Click again for the next suggestion; a
  name you type is preserved. Review the values and choose **Apply** to save.
- **Edit** changes a color while retaining its assignments. The native picker and
  valid hex input stay synchronized. Choose **Apply** to save or **Cancel** to discard.
- **Remove** takes a color out of the palette after you confirm. Folders that used it
  take the color of the closest parent folder that has one, or have no color.

Names must be nonempty and distinct. Duplicate names or resolved hex colors show
guidance and prevent Apply. Built-in colors follow the theme until their hex value
is changed. Previews and rendered colors adjust for contrast, so they may differ
from the entered seed.

Suggestions start with vivid colors, then muted ones, skipping any that resemble a
color you already have. Once few named colors remain, generated ones named `Color 1`,
`Color 2` and so on fill in. Colors are compared as icons on Obsidian's default light
and dark backgrounds, so spacing may differ in other themes. Like any palette color,
a suggestion adjusts for contrast when shown.

![Plugin settings with the eight built-in colors, their edit and remove buttons, Add color and the first folder colors.](../assets/images/config_panel_1.png)

## Appearance preferences

| Preference                  | Default | Effect                                                                   |
| --------------------------- | ------- | ------------------------------------------------------------------------ |
| Color folder and file icons | On      | Shows folder colors on icons in the file explorer.                       |
| Color folder and file names | Off     | Shows folder colors on names in the file explorer.                       |
| Color tab icons             | On      | Shows folder colors on file icons in tabs. Phones do not show tab icons. |

Preferences are independent and preserve assignments. Tab names retain the
theme's styling. Native focus, selection and names remain usable without color.

![Folder colors list above the Appearance section, with the default switches: icons on, names off and tab icons on.](../assets/images/config_panel_2.png)

The screenshots in this guide show version 0.3.1 in Obsidian 1.16.2 with the default
theme and made-up notes. See the [image notes](../assets/images/README.md).

## Language

The plugin is available in English and Spanish. It follows Obsidian's language,
set in **Settings → General → Language**; other languages show English. Restart
Obsidian after changing it.

Built-in colors with their original English name are shown in Obsidian's language.
The plugin always saves that English name, so changing the language does not change
your settings. Names you choose stay as you typed them, with one exception: giving a
built-in color its original English name makes it follow the language again. Another
color cannot use that English name while the built-in color keeps it. This guide uses
the English names.

## Commands and keyboard use

**Set folder color…** chooses a folder; **Manage palette** opens palette management.
Neither command has a default hotkey. Assign one in Obsidian's **Settings → Hotkeys**.

Use **Tab / Shift + Tab** to move between controls, **Space** to activate a focused
switch or palette button, and **Escape** to cancel a dialog. With Windows Narrator,
disable Scan Mode using **Caps Lock + Space** before toggling switches. See
[accessibility](ACCESSIBILITY.md) for details and tested scope.

## Saving and recovery

Edits save automatically when applied. Controls involved in a save pause while it
is pending. A failed save keeps the edit visible for the current session and offers
**Retry saving** in Settings. Resolve the storage problem and retry before reloading
or closing Obsidian. If another device or program changes the settings file first, the
plugin keeps those settings and tells you that the unsaved edit was not kept.
Validation errors instead require correcting the input.

Damaged, unreadable or newer-format settings disable editing and preserve the
saved file. A first installation with no settings file remains writable; loading
alone does not save defaults or repair data.

If recovery is needed:

1. Close Obsidian and back up this plugin's exact `data.json` from its installation
   folder. Keep the backup outside the plugin folder.
2. For newer-format data, install a compatible newer plugin version. For damaged
   data, restore a known-good backup; for access failures, restore file access.
3. Reopen Obsidian and check the plugin's guidance before editing.

To deliberately start over, move the backed-up `data.json` out of the installation
folder while Obsidian is closed. Reopening uses the default palette and clears
previous assignments. There is no automatic repair or reset button.

## Get help

For missing colors, check the nearest folder assignment and the relevant Appearance
preference. Unsupported views or backgrounds that cannot be safely measured use
native foregrounds. Theme/snippet interactions may affect presentation.

Use the repository's bug form with plugin/app versions, operating system, theme
and reproduction steps using synthetic content. Include assistive technology for
accessibility issues. Keep private paths and settings out of public reports;
see [SECURITY.md](../SECURITY.md) for private vulnerability reporting.
