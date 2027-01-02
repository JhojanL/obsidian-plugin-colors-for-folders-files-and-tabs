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
	assignedColor: (name: string) => `This folder has its own color: ${name}.`,
	inheritedColor: (name: string, path: string) =>
		`Inherits ${name} from ${path}.`,
	noInheritedColor: 'This folder has no color and does not inherit one.',
	notSavedYet: 'Changes are not saved yet.',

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
	hexHelp: 'Enter # and six hex digits.',
	followsTheme:
		'This color follows your theme until you change its hex value.',
	folderPreview: 'Folder preview',
	previewHelp:
		'The preview adapts the color to the current appearance. Subfolders and files use slightly different shades.',
	suggestColor: 'Suggest color',
	noSuggestion: 'There are no more colors to suggest. Choose one yourself.',
	/** name is null when a generated color keeps the name the user typed. */
	suggestedColor: (name: string | null, hex: string) =>
		`Suggested ${name ?? 'color'}, ${hex}.`,
	nameRequired: 'Enter a color name.',
	hexRequired: 'Enter # and six hex digits, such as #8b6cef.',
	nameExists: (name: string) => `A color named "${name}" already exists.`,
	hexExists: (name: string) => `This color already exists as "${name}".`,

	// Removal dialog
	removeColorTitle: 'Remove color?',
	removeColor: 'Remove color',
	removeQuestion: (name: string) => `Remove ${name} from the palette?`,
	removeEffect: (folders: number) =>
		folders === 1
			? '1 folder uses this color. This folder and its contents will use the color of the closest parent folder that has one. If there is none, they will have no color.'
			: `${folders} folders use this color. These folders and their contents will use the color of the closest parent folder that has one. If there is none, they will have no color.`,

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
	colorTabIconsHelp:
		'Show folder colors on the icons of tabs that show a file.',
	settingsUnavailable:
		'Saved color settings could not be loaded. Restore the saved data or update the plugin before editing.',
	saveFailed: (error: string) =>
		`Your changes are shown but not saved. ${error} Select "Retry saving".`,

	// Notices and errors
	newerSettings:
		'Color settings were saved by a newer plugin version. Update the plugin before editing colors.',
	unreadableSettings:
		'Color settings could not be loaded. Your saved data was not changed. Restore it before editing colors.',
	updateFailed: 'Could not update colors.',
	unsavedKept:
		'Unsaved changes are kept. Try the action again, or select "Retry saving" in settings to save them.',
	folderUnavailable:
		'This folder is no longer available. Choose another folder.',
	folderMoved: 'This folder was moved or deleted. Choose a folder again.',
	referencesChanged:
		'The folders that use this color changed. Close this dialog and check the list again before removing the color.',
	recoverFirst: 'Restore your saved color settings before editing.',
	invalidChange: 'This change to the color settings is not valid.',
	storageUnavailable: 'Storage is not available.',
	pluginUnloaded: 'The plugin is no longer active.',
	changedExternally:
		'Color settings changed while you were editing. Try again.',
	fileNotSaved: 'The settings file could not be saved.',
	colorMissing: 'The selected color is no longer in the palette.',
	folderRequired: 'Choose a folder inside the vault.',
	moveConflict:
		'Moving the colors of this folder would replace a color that is already assigned.',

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
