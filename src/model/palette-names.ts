import { t } from '../i18n';
import { paletteColorErrors } from './palette-validation';
import { defaultSettings } from './settings';
import type { ColorSettings } from './types';

/** English names saved for untouched default colors, keyed by palette ID. */
const STORED_NAMES: ReadonlyMap<string, string> = new Map(
	defaultSettings().palette.map(({ id, name }) => [id, name]),
);

/** Look up a default color's name in the interface language; other IDs have none. */
function shownName(id: string): string | undefined {
	const names: Readonly<Record<string, string>> = t().paletteNames;
	return STORED_NAMES.has(id) ? names[id] : undefined;
}

/** Replace names equal to from with to, by palette ID, unless another color in settings already uses that name. */
function renameDefaults(
	settings: ColorSettings,
	from: (id: string) => string | undefined,
	to: (id: string) => string | undefined,
): ColorSettings {
	let renamed = false;
	const palette = settings.palette.map((color) => {
		const name = to(color.id);
		if (!name || name === color.name || color.name !== from(color.id))
			return color;
		const candidate = Object.freeze({ ...color, name });
		if (paletteColorErrors(candidate, settings.palette).nameError)
			return color;
		renamed = true;
		return candidate;
	});
	return renamed
		? Object.freeze({ ...settings, palette: Object.freeze(palette) })
		: settings;
}

/** Show untouched default names in the interface language; names chosen by the user stay as they are. */
export function showDefaultNames(settings: ColorSettings): ColorSettings {
	return renameDefaults(settings, (id) => STORED_NAMES.get(id), shownName);
}

/** Restore the English default names before saving, so data.json does not depend on the interface language. */
export function storeDefaultNames(settings: ColorSettings): ColorSettings {
	return renameDefaults(settings, shownName, (id) => STORED_NAMES.get(id));
}
