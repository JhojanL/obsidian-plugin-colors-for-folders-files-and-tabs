import { readColorSeed } from './settings';
import type { ColorSeed, PaletteColor } from './types';

export type SeedHexResolver = (seed: ColorSeed) => string | null;

export interface PaletteColorErrors {
	readonly nameError: string;
	readonly hexError: string;
}

/** Compare name using Unicode compatibility normalization, lowercase text, and collapsed whitespace; display text is unchanged. */
function nameKey(name: string): string {
	return name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

/** Append the lowest number, from first upward, that leaves base unused in palette. */
function numberedName(
	palette: readonly PaletteColor[],
	base: string,
	first: number,
): string {
	const names = new Set(palette.map((color) => nameKey(color.name)));
	let number = first;
	while (names.has(nameKey(`${base} ${number}`))) number++;
	return `${base} ${number}`;
}

/** Choose the lowest unused Color number in palette, for colors without a descriptive name. */
export function nextColorName(palette: readonly PaletteColor[]): string {
	return numberedName(palette, 'Color', 1);
}

/** Keep name when palette has no equivalent; otherwise number it, starting at 2. */
export function uniqueColorName(
	palette: readonly PaletteColor[],
	name: string,
): string {
	const key = nameKey(name);
	return palette.some((color) => nameKey(color.name) === key)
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
	const sameName = others.find((entry) => nameKey(entry.name) === name);
	const hex = hexKey(resolveSeedHex(color.seed));
	const sameHex = hex
		? others.find((entry) => hexKey(resolveSeedHex(entry.seed)) === hex)
		: undefined;
	return {
		nameError: sameName
			? `A color named "${sameName.name}" already exists.`
			: '',
		hexError: sameHex
			? `This color already exists as "${sameHex.name}".`
			: '',
	};
}
