import type { Messages } from './en';

/** Spanish interface text, using the same polite form and terms as Obsidian's own Spanish interface. */
export const es: Messages = {
	// Shared actions and names
	cancel: 'Cancelar',
	apply: 'Aplicar',
	done: 'Listo',
	palette: 'Paleta',
	addColor: 'Añadir color',
	setFolderColor: 'Elegir color de carpeta',
	openFolderColor: 'Elegir color de carpeta…',
	managePalette: 'Administrar paleta',
	useInheritedColor: 'Usar color heredado',
	retrySaving: 'Guardar de nuevo',

	// Folder chooser
	chooseFolder: 'Elegir una carpeta',
	chooseFolderPlaceholder: 'Elija una carpeta…',
	noMatchingFolders: 'No se encontraron carpetas.',

	// Assignment dialog
	folderLabel: (path) => `Carpeta: ${path}`,
	assignedColor: (name) => `Color de esta carpeta: ${name}.`,
	inheritedColor: (name, path) => `Color heredado de ${path}: ${name}.`,
	noInheritedColor: 'Esta carpeta no tiene color y tampoco hereda ninguno.',
	notSavedYet: 'Es posible que los cambios aún no se hayan guardado.',

	// Palette controls
	paletteColors: 'Colores de la paleta',
	editNamedColor: (name) => `Editar ${name}`,
	deleteNamedColor: (name) => `Eliminar ${name}`,
	emptyPalette: 'Todavía no hay colores. Añada uno para empezar.',
	selectedColor: (name) => `Color seleccionado: ${name}.`,
	selectColor: 'Elija un color.',

	// Color editor
	editColor: 'Editar color',
	colorName: 'Nombre del color',
	colorPicker: 'Selector de color',
	hexColor: 'Color hexadecimal',
	hexHelp: 'Escriba # seguido de seis dígitos hexadecimales.',
	followsTheme:
		'Este color cambia con el tema. Si edita su valor hexadecimal, quedará fijo.',
	folderPreview: 'Vista previa de la carpeta',
	previewHelp:
		'La vista previa adapta el color a la apariencia actual. Las subcarpetas y los archivos usan tonos un poco distintos.',
	suggestColor: 'Sugerir color',
	noSuggestion: 'No hay más colores para sugerir. Elija uno manualmente.',
	suggestedColor: (name, hex) =>
		`Color sugerido: ${name === null ? '' : `${name}, `}${hex}.`,
	nameRequired: 'Escriba un nombre para el color.',
	hexRequired:
		'Escriba # seguido de seis dígitos hexadecimales, por ejemplo, #8b6cef.',
	nameExists: (name) => `Ya existe un color llamado «${name}».`,
	nameReserved: (name, shown) =>
		`«${name}» es el nombre en inglés de «${shown}». Elija otro nombre.`,
	hexExists: (name) => `Este color ya está en la paleta como «${name}».`,

	// Removal dialog
	removeColorTitle: '¿Eliminar color?',
	removeColor: 'Eliminar color',
	removeQuestion: (name) => `¿Quiere eliminar ${name} de la paleta?`,
	removeEffect: (folders) =>
		folders === 1
			? 'Este color está asignado a 1 carpeta. Al eliminarlo, la carpeta usará el color de la carpeta superior más cercana que todavía tenga uno o quedará sin color. Las subcarpetas que tengan otro color propio lo conservarán.'
			: `Este color está asignado a ${folders} carpetas. Al eliminarlo, usarán el color de la carpeta superior más cercana que todavía tenga uno o quedarán sin color. Las subcarpetas que tengan otro color propio lo conservarán.`,

	// Settings
	folderAssignments: 'Colores de carpetas',
	inheritanceHelp:
		'Una carpeta sin color propio usa el de la carpeta superior más cercana que tenga uno.',
	noAssignments: 'Ninguna carpeta tiene color propio.',
	unknownColor: 'Color desconocido',
	folderMissing: 'Carpeta no encontrada',
	change: 'Cambiar',
	changeFolderColor: (path) => `Cambiar el color de ${path}`,
	inheritFolderColor: (path) => `Usar color heredado en ${path}`,
	appearance: 'Apariencia',
	colorIcons: 'Colorear íconos de carpetas y archivos',
	colorIconsHelp:
		'Muestra los colores de las carpetas en los íconos del explorador de archivos.',
	colorNames: 'Colorear nombres de carpetas y archivos',
	colorNamesHelp:
		'Muestra los colores de las carpetas en los nombres del explorador de archivos.',
	colorTabIcons: 'Colorear íconos de pestañas',
	colorTabIconsHelp:
		'Muestra los colores de las carpetas en los íconos de archivo de las pestañas.',
	noPhoneTabIcons: 'Los teléfonos no muestran íconos en las pestañas.',
	settingsUnavailable:
		'No se pudieron cargar los ajustes de color. Compruebe el acceso al archivo, restaure una copia de seguridad o actualice el complemento antes de editar.',
	saveFailed: (error) =>
		`Los cambios se ven, pero es posible que no se hayan guardado. ${error} Seleccione «Guardar de nuevo» antes de cerrar Obsidian.`,

	// Notices and errors
	newerSettings:
		'Los ajustes de color se guardaron con una versión más reciente del complemento. Actualice el complemento antes de editar colores.',
	unreadableSettings:
		'No se pudieron cargar los ajustes de color. El archivo de ajustes no se modificó. Compruebe el acceso al archivo o restaure una copia de seguridad.',
	updateFailed: 'No se pudieron actualizar los colores.',
	unsavedKept:
		'Los cambios se conservan por ahora. Inténtelo de nuevo o seleccione «Guardar de nuevo» en los ajustes antes de cerrar Obsidian.',
	folderUnavailable: 'Esta carpeta ya no está disponible. Elija otra.',
	folderMoved:
		'Esta carpeta se movió o se eliminó. Cierre esta ventana y elija una carpeta de nuevo.',
	referencesChanged:
		'La lista de carpetas con este color cambió. Cierre esta ventana y vuelva a abrirla para revisar la lista.',
	recoverFirst: 'Restaure los ajustes de color guardados antes de editar.',
	invalidChange: 'Revise los ajustes de color e inténtelo de nuevo.',
	storageUnavailable: 'El almacenamiento no está disponible.',
	pluginUnloaded: 'El complemento de colores ya no está activo.',
	changedExternally:
		'Los ajustes de color cambiaron mientras editaba. Inténtelo de nuevo.',
	fileNotSaved: 'No se pudo confirmar que el archivo de ajustes se guardara.',
	editReplaced:
		'Los ajustes de color cambiaron en otro lugar y sus cambios sin guardar no se conservaron. Revise los ajustes actuales e inténtelo de nuevo.',
	colorMissing: 'El color elegido ya no está en la paleta.',
	folderRequired: 'Elija una carpeta que esté dentro de la bóveda.',
	moveConflict:
		'No se pudo mover el color de la carpeta porque la nueva ubicación ya tiene uno.',

	// Names
	paletteNames: {
		red: 'Rojo',
		orange: 'Naranja',
		yellow: 'Amarillo',
		green: 'Verde',
		cyan: 'Cian',
		blue: 'Azul',
		purple: 'Morado',
		pink: 'Rosa',
	},
	suggestedNames: {
		Magenta: 'Magenta',
		Indigo: 'Índigo',
		Sky: 'Celeste',
		Emerald: 'Esmeralda',
		Rose: 'Rosa intenso',
		Coral: 'Coral',
		Lime: 'Lima',
		Brown: 'Marrón',
		Wine: 'Vino',
		Slate: 'Pizarra',
		Forest: 'Verde bosque',
		Sand: 'Arena',
		Lavender: 'Lavanda',
		Sage: 'Salvia',
		Mauve: 'Malva',
	},
	numberedColor: 'Color',
};
