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
	notSavedYet: 'Los cambios aún no se han guardado.',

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
	hexHelp: 'Use # y seis dígitos hexadecimales.',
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
	hexRequired: 'Escriba # y seis dígitos hexadecimales, por ejemplo #8b6cef.',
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
			? 'Hay 1 carpeta con este color. Esa carpeta y su contenido usarán el color de la carpeta superior más cercana que tenga uno. Si no hay ninguna, quedarán sin color.'
			: `Hay ${folders} carpetas con este color. Esas carpetas y su contenido usarán el color de la carpeta superior más cercana que tenga uno. Si no hay ninguna, quedarán sin color.`,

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
	colorIcons: 'Colorear íconos',
	colorIconsHelp:
		'Colorea los íconos de carpetas y archivos en el explorador de archivos.',
	colorNames: 'Colorear nombres',
	colorNamesHelp:
		'Colorea también los nombres de carpetas y archivos en el explorador de archivos.',
	colorTabIcons: 'Colorear íconos de pestañas',
	colorTabIconsHelp:
		'Colorea los íconos de las pestañas que muestran un archivo.',
	settingsUnavailable:
		'No se pudieron cargar los ajustes de color guardados. Recupere los datos guardados o actualice el complemento antes de editar.',
	saveFailed: (error) =>
		`Los cambios se ven, pero no se han guardado. ${error} Seleccione «Guardar de nuevo».`,

	// Notices and errors
	newerSettings:
		'Los ajustes de color se guardaron con una versión más reciente del complemento. Actualice el complemento antes de editar colores.',
	unreadableSettings:
		'No se pudieron cargar los ajustes de color. Los datos guardados no se modificaron; recupérelos antes de editar colores.',
	updateFailed: 'No se pudieron actualizar los colores.',
	unsavedKept:
		'Los cambios sin guardar se conservan. Inténtelo de nuevo o seleccione «Guardar de nuevo» en los ajustes.',
	folderUnavailable: 'Esta carpeta ya no está disponible. Elija otra.',
	folderMoved: 'Esta carpeta se movió o se eliminó. Vuelva a elegirla.',
	referencesChanged:
		'Las carpetas que usan este color cambiaron. Cierre esta ventana y revise de nuevo antes de eliminarlo.',
	recoverFirst: 'Recupere los ajustes de color guardados antes de editar.',
	invalidChange: 'El cambio en los ajustes de color no es válido.',
	storageUnavailable: 'El almacenamiento no está disponible.',
	pluginUnloaded: 'El complemento de colores ya no está activo.',
	changedExternally:
		'Los ajustes de color cambiaron mientras editaba. Inténtelo de nuevo.',
	fileNotSaved: 'No se pudo guardar el archivo de ajustes.',
	pendingReplaced:
		'Los ajustes de color cambiaron en otro lugar y sus cambios sin guardar no se conservaron. Revise los ajustes actuales e inténtelo de nuevo.',
	colorMissing: 'El color elegido ya no está en la paleta.',
	folderRequired: 'Elija una carpeta que esté dentro de la bóveda.',
	moveConflict:
		'Mover los colores de la carpeta reemplazaría un color que ya está asignado.',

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
		Rose: 'Fresa',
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
