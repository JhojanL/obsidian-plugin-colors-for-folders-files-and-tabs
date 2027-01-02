/** English interface text. Other languages implement this shape, so a missing text fails type checks. */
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
	assignedColor: (name: string) => `Assigned ${name}.`,
	inheritedColor: (name: string, path: string) =>
		`Inherits ${name} from ${path}.`,
	noInheritedColor: 'No colored ancestor. This folder is neutral.',
	notSavedYet: 'Changes are not saved yet.',

	// Palette controls
	paletteColors: 'Palette colors',
	editNamedColor: (name: string) => `Edit ${name}`,
	deleteNamedColor: (name: string) => `Delete ${name}`,
	emptyPalette: 'No colors yet. Select Add color to begin.',
	selectedColor: (name: string) => `${name} selected.`,
	selectColor: 'Select a color.',

	// Color editor
	editColor: 'Edit color',
	colorName: 'Color name',
	colorPicker: 'Color picker',
	hexColor: 'Hex color',
	hexHelp: 'Use # followed by six hex digits.',
	followsTheme:
		'This color follows your theme until you change its hex value.',
	folderPreview: 'Folder preview',
	previewHelp:
		'Preview adjusts the color for this appearance. Descendants use subtle variations.',
	suggestColor: 'Suggest color',
	noSuggestion: 'No unused suggestion found. Choose a color manually.',
	/** name is null when a generated color keeps the name the user typed. */
	suggestedColor: (name: string | null, hex: string) =>
		`Suggested ${name ?? 'color'}, ${hex}.`,
	nameRequired: 'Enter a color name.',
	hexRequired: 'Enter six hex digits, such as #8b6cef.',
	nameExists: (name: string) => `A color named "${name}" already exists.`,
	/** name is the stored English name of a built-in color; shown is the translation the user sees for it. */
	nameReserved: (name: string, shown: string) =>
		`"${name}" is the English name of "${shown}". Choose another name.`,
	hexExists: (name: string) => `This color already exists as "${name}".`,

	// Removal dialog
	removeColorTitle: 'Remove color?',
	removeColor: 'Remove color',
	removeQuestion: (name: string) => `Remove ${name} from the palette?`,
	removeEffect: (folders: number) =>
		`This clears ${folders} explicit folder assignment${folders === 1 ? '' : 's'}. Affected folders and their descendants inherit their nearest remaining colored ancestor, or become neutral.`,

	// Settings
	folderAssignments: 'Folder assignments',
	inheritanceHelp:
		'Folders without an assignment inherit their nearest colored ancestor.',
	noAssignments: 'No explicit assignments.',
	unknownColor: 'Unknown color',
	folderMissing: 'Folder missing',
	change: 'Change',
	changeFolderColor: (path: string) => `Change color for ${path}`,
	inheritFolderColor: (path: string) => `Use inherited color for ${path}`,
	appearance: 'Appearance',
	colorIcons: 'Color icons',
	colorIconsHelp: 'Color folder and file icons in the Explorer.',
	colorNames: 'Color names',
	colorNamesHelp: 'Also color folder and file names in the Explorer.',
	colorTabIcons: 'Color tab icons',
	colorTabIconsHelp: 'Color file-type icons in file-backed tabs.',
	settingsUnavailable:
		'Saved color settings could not be loaded. Recover the saved data or update the plugin before editing.',
	saveFailed: (error: string) =>
		`Changes are visible but not saved. ${error} Select Retry saving.`,

	// Notices and errors
	newerSettings:
		'Color settings were saved by a newer plugin version. Update the plugin before editing colors.',
	unreadableSettings:
		'Color settings could not be loaded. Saved data was kept; recover it before editing colors.',
	updateFailed: 'Could not update colors.',
	unsavedKept:
		'Unsaved changes are kept. Try the action again, or select Retry saving in settings to save them.',
	folderUnavailable:
		'This folder is no longer available. Choose another folder.',
	folderMoved: 'This folder moved or was deleted. Choose it again.',
	referencesChanged:
		'Folder references changed. Close this dialog and review the removal again.',
	recoverFirst: 'Saved color settings must be recovered before editing.',
	invalidChange: 'The color settings change is invalid.',
	storageUnavailable: 'Storage unavailable.',
	pluginUnloaded: 'The color plugin has been unloaded.',
	changedExternally: 'Color settings changed externally; retry the edit.',
	fileNotSaved: 'The settings file could not be saved.',
	pendingReplaced:
		'Color settings were changed elsewhere, so your unsaved changes were not kept. Check the current settings and try again.',
	colorMissing: 'The selected palette color does not exist.',
	folderRequired: 'A non-root vault folder path is required.',
	moveConflict:
		'Moving folder color assignments would replace an existing assignment.',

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
