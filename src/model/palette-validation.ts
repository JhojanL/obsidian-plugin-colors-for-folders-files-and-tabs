import { t } from '../i18n';
import { nameKey, shownColorName } from './palette-names';
import { readColorSeed } from './settings';
import type { ColorSeed, PaletteColor } from './types';

export type SeedHexResolver = (seed: ColorSeed) => string | null;

export interface PaletteColorErrors {
	readonly nameError: string;
	readonly hexError: string;
}

/** List comparison keys for every stored and shown name in palette; both must stay unique across languages. */
function takenNames(palette: readonly PaletteColor[]): Set<string> {
	return new Set(
		palette.flatMap((color) => [
			nameKey(color.name),
			nameKey(shownColorName(color, palette)),
		]),
	);
}

/** Append the lowest number, from first upward, that leaves base unused in palette. */
function numberedName(
	palette: readonly PaletteColor[],
	base: string,
	first: number,
): string {
	const names = takenNames(palette);
	let number = first;
	while (names.has(nameKey(`${base} ${number}`))) number++;
	return `${base} ${number}`;
}

/** Choose the lowest unused number for a color in palette, for colors without a descriptive name. */
export function nextColorName(palette: readonly PaletteColor[]): string {
	return numberedName(palette, t().numberedColor, 1);
}

/** Keep name when palette has no equivalent; otherwise number it, starting at 2. */
export function uniqueColorName(
	palette: readonly PaletteColor[],
	name: string,
): string {
	return takenNames(palette).has(nameKey(name))
		? numberedName(palette, name, 2)
		: name;
}

/** Normalize value to an opaque six-digit hex key; null and unresolved theme tokens have no key. */
function hexKey(value: string | null): string | null {
	const seed = readColorSeed(value?.trim());
	return seed?.startsWith('#') ? seed : null;
}

/** Find color's conflicts across palette, excluding its stable ID; resolveSeedHex supplies live theme values when available. */
export function paletteColorErrors(
	color: PaletteColor,
	palette: readonly PaletteColor[],
	resolveSeedHex: SeedHexResolver = (seed) => seed,
): PaletteColorErrors {
	const others = palette.filter((entry) => entry.id !== color.id);
	const name = nameKey(color.name);
	/** Show entry's name as the full palette does; leaving out the edited color could show a name that it already uses. */
	const shown = (entry: PaletteColor): string =>
		shownColorName(entry, palette);
	const sameShown = others.find((entry) => nameKey(shown(entry)) === name);
	// A translated built-in color still stores its English name, which the user cannot see.
	const sameStored = others.find((entry) => nameKey(entry.name) === name);
	const hex = hexKey(resolveSeedHex(color.seed));
	const sameHex = hex
		? others.find((entry) => hexKey(resolveSeedHex(entry.seed)) === hex)
		: undefined;
	return {
		nameError: sameShown
			? t().nameExists(shown(sameShown))
			: sameStored
				? t().nameReserved(sameStored.name, shown(sameStored))
				: '',
		hexError: sameHex ? t().hexExists(shown(sameHex)) : '',
	};
}
