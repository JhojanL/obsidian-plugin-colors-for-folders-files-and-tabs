/**
 * English interface text. Other languages implement this shape, so a missing text fails type checks.
 * In texts with values, path is a folder's full path in the vault and name is a color name as the user sees it.
 */
export const en = {
	// Shared actions and names
	cancel: 'Cancel',
	apply: 'Apply',
	done: 'Done',
	palette: 'Palette',
	addColor: 'Add color',
	setFolderColor: 'Set folder color',
	openFolderColor: 'Set folder color…',
	managePalette: 'Manage palette',
	useInheritedColor: 'Use inherited color',
	retrySaving: 'Retry saving',

	// Folder chooser
	chooseFolder: 'Choose a folder',
	chooseFolderPlaceholder: 'Choose a folder…',
	noMatchingFolders: 'No matching folders.',

	// Assignment dialog
	folderLabel: (path: string) => `Folder: ${path}`,
	assignedColor: (name: string) => `This folder has its own color: ${name}.`,
	inheritedColor: (name: string, path: string) =>
		`Inherits ${name} from ${path}.`,
	noInheritedColor: 'This folder has no color and does not inherit one.',
	notSavedYet: 'Your changes may not be saved yet.',

	// Palette controls
	paletteColors: 'Palette colors',
	editNamedColor: (name: string) => `Edit ${name}`,
	deleteNamedColor: (name: string) => `Remove ${name}`,
	emptyPalette: 'No colors yet. Add a color to begin.',
	selectedColor: (name: string) => `${name} selected.`,
	selectColor: 'Select a color.',

	// Color editor
	editColor: 'Edit color',
	colorName: 'Color name',
	colorPicker: 'Color picker',
	hexColor: 'Hex color',
	hexHelp: 'Enter # followed by six hex digits.',
	followsTheme:
		'This color follows your theme until you change its hex value.',
	folderPreview: 'Folder preview',
	previewHelp:
		'The preview adapts the color to the current appearance. Subfolders and files use slightly different shades.',
	suggestColor: 'Suggest color',
	noSuggestion: 'There are no more colors to suggest. Choose one yourself.',
	/** name is null when a generated color keeps the name the user typed; hex includes its leading #. */
	suggestedColor: (name: string | null, hex: string) =>
		`Suggested ${name ?? 'color'}, ${hex}.`,
	nameRequired: 'Enter a color name.',
	hexRequired: 'Enter # followed by six hex digits, such as #8b6cef.',
	nameExists: (name: string) => `A color named "${name}" already exists.`,
	/** name is the stored English name of a built-in color; shown is the translation the user sees for it. */
	nameReserved: (name: string, shown: string) =>
		`"${name}" is the English name of "${shown}". Choose another name.`,
	hexExists: (name: string) => `This color already exists as "${name}".`,

	// Removal dialog
	removeColorTitle: 'Remove color?',
	removeColor: 'Remove color',
	removeQuestion: (name: string) => `Remove ${name} from the palette?`,
	/** folders counts only folders with this color of their own, not those that inherit it. */
	removeEffect: (folders: number) =>
		folders === 1
			? 'This color is set on 1 folder. Without it, the folder uses the color of the closest parent folder that still has one, or no color. Subfolders with a different color of their own keep it.'
			: `This color is set on ${folders} folders. Without it, they use the color of the closest parent folder that still has one, or no color. Subfolders with a different color of their own keep it.`,

	// Settings
	folderAssignments: 'Folder colors',
	inheritanceHelp:
		'A folder without its own color uses the color of the closest parent folder that has one.',
	noAssignments: 'No folder has its own color.',
	unknownColor: 'Unknown color',
	folderMissing: 'Folder not found',
	change: 'Change',
	changeFolderColor: (path: string) => `Change color for ${path}`,
	inheritFolderColor: (path: string) => `Use inherited color for ${path}`,
	appearance: 'Appearance',
	colorIcons: 'Color folder and file icons',
	colorIconsHelp: 'Show folder colors on icons in the file explorer.',
	colorNames: 'Color folder and file names',
	colorNamesHelp: 'Show folder colors on names in the file explorer.',
	colorTabIcons: 'Color tab icons',
	colorTabIconsHelp: 'Show folder colors on file icons in tabs.',
	noPhoneTabIcons: 'Phones do not show tab icons.',
	settingsUnavailable:
		'Could not load your color settings. Check file access, restore a backup or update the plugin before editing.',
	/** error is a complete sentence: one of the texts below or Obsidian's own message. */
	saveFailed: (error: string) =>
		`Your changes are shown but may not be saved. ${error} Select "Retry saving" before closing Obsidian.`,

	// Notices and errors
	newerSettings:
		'Color settings were saved by a newer plugin version. Update the plugin before editing colors.',
	unreadableSettings:
		'Could not load your color settings. The settings file was not changed. Check file access or restore a backup.',
	updateFailed: 'Could not update colors.',
	unsavedKept:
		'Your changes are kept for now. Try again, or select "Retry saving" in settings before closing Obsidian.',
	folderUnavailable:
		'This folder is no longer available. Choose another folder.',
	folderMoved:
		'This folder was moved or deleted. Close this dialog and choose a folder again.',
	referencesChanged:
		'The list of folders with this color changed. Close this dialog and open it again to check the list.',
	recoverFirst: 'Restore your saved color settings before editing.',
	invalidChange: 'Check your color settings and try again.',
	storageUnavailable: 'Storage is not available.',
	pluginUnloaded: 'The plugin is no longer active.',
	changedExternally:
		'Color settings changed while you were editing. Try again.',
	fileNotSaved: 'Could not confirm that the settings file was saved.',
	editReplaced:
		'Color settings were changed elsewhere, so your unsaved changes were not kept. Check the current settings and try again.',
	colorMissing: 'The selected color is no longer in the palette.',
	folderRequired: 'Choose a folder inside the vault.',
	moveConflict:
		"Could not move the folder's color because the new location already has one.",

	// Names: paletteNames is keyed by stable palette ID, suggestedNames by English name.
	paletteNames: {
		red: 'Red',
		orange: 'Orange',
		yellow: 'Yellow',
		green: 'Green',
		cyan: 'Cyan',
		blue: 'Blue',
		purple: 'Purple',
		pink: 'Pink',
	},
	suggestedNames: {
		Magenta: 'Magenta',
		Indigo: 'Indigo',
		Sky: 'Sky',
		Emerald: 'Emerald',
		Rose: 'Rose',
		Coral: 'Coral',
		Lime: 'Lime',
		Brown: 'Brown',
		Wine: 'Wine',
		Slate: 'Slate',
		Forest: 'Forest',
		Sand: 'Sand',
		Lavender: 'Lavender',
		Sage: 'Sage',
		Mauve: 'Mauve',
	},
	/** Base for numbered names such as Color 1. */
	numberedColor: 'Color',
};

export type Messages = Readonly<typeof en>;
