import { t } from '../i18n';
import { defaultSettings } from './settings';
import type { PaletteColor } from './types';

/** English names stored for built-in colors, keyed by palette ID. */
const ENGLISH_NAMES: ReadonlyMap<string, string> = new Map(
	defaultSettings().palette.map(({ id, name }) => [id, name]),
);

/** Compare name using Unicode compatibility normalization, lowercase text, and collapsed whitespace; display text is unchanged. */
export function nameKey(name: string): string {
	return name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

/**
 * Name to show for color: a built-in color with its English name uses the interface language.
 * When another color in palette already has the translation, the stored name is shown, so no name appears twice.
 * The result is for display only; saving it would turn a translation into a name chosen by the user.
 */
export function shownColorName(
	color: PaletteColor,
	palette: readonly PaletteColor[],
): string {
	if (color.name !== ENGLISH_NAMES.get(color.id)) return color.name;
	const translations: Readonly<Record<string, string>> = t().paletteNames;
	const translated = translations[color.id];
	if (!translated) return color.name;
	const key = nameKey(translated);
	return palette.some(
		(entry) => entry.id !== color.id && nameKey(entry.name) === key,
	)
		? color.name
		: translated;
}
