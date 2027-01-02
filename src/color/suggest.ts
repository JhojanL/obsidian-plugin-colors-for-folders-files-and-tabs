import type { Messages } from '../i18n/en';
import type { SeedHexResolver } from '../model/palette-validation';
import type { ColorSeed, ThemeColorToken } from '../model/types';
import { adaptColor } from './adapt';
import { INDICATOR_CONTRAST } from './engine';
import { fromOklch, toOklch } from './oklch';
import { parseColor, toHex, type Rgba } from './rgba';
import type { AppearanceMode } from './variants';

export interface ColorSuggestion {
	/** Descriptive English name, translated when shown; generated colors have none. */
	readonly name?: keyof Messages['suggestedNames'];
	readonly hex: `#${string}`;
}

type Lab = readonly [number, number, number];

/** One color's OKLab coordinates as rendered in each appearance. */
type Rendered = Readonly<Record<AppearanceMode, Lab>>;

interface Candidate extends ColorSuggestion {
	readonly rendered: Rendered;
}

// Default-theme values read from Obsidian 1.16.2; used only to compare suggestions.
const SURFACES: Readonly<Record<AppearanceMode, Rgba>> = {
	dark: parseColor('#282828')!,
	light: parseColor('#f6f6f6')!,
};

const THEME_DEFAULTS: Readonly<
	Record<ThemeColorToken, Readonly<Record<AppearanceMode, string>>>
> = {
	'--color-red': { dark: '#fb464c', light: '#e93147' },
	'--color-orange': { dark: '#e9973f', light: '#ec7500' },
	'--color-yellow': { dark: '#e0de71', light: '#e0ac00' },
	'--color-green': { dark: '#44cf6e', light: '#08b94e' },
	'--color-cyan': { dark: '#53dfdd', light: '#00bfbc' },
	'--color-blue': { dark: '#027aff', light: '#086ddd' },
	'--color-purple': { dark: '#a882ff', light: '#7852ee' },
	'--color-pink': { dark: '#fa99cd', light: '#d53984' },
};

// Both lists were tuned together so that, after contrast adaptation in light and dark, entries
// stay apart from one another and from Obsidian's default palette. Recheck spacing when editing.
const VIVID: readonly ColorSuggestion[] = [
	{ name: 'Magenta', hex: '#c13ad9' },
	{ name: 'Indigo', hex: '#5a5ac4' },
	{ name: 'Sky', hex: '#32aef5' },
	{ name: 'Emerald', hex: '#129e71' },
	{ name: 'Rose', hex: '#ee7392' },
	{ name: 'Coral', hex: '#ff6c4f' },
	{ name: 'Lime', hex: '#9fbe00' },
];
const MUTED: readonly ColorSuggestion[] = [
	{ name: 'Brown', hex: '#925b25' },
	{ name: 'Wine', hex: '#a6344a' },
	{ name: 'Slate', hex: '#687c99' },
	{ name: 'Forest', hex: '#4d7c49' },
	{ name: 'Sand', hex: '#d4b892' },
	{ name: 'Lavender', hex: '#a9a6f1' },
	{ name: 'Sage', hex: '#789d81' },
	{ name: 'Mauve', hex: '#a77696' },
];

/** Rendered OKLab distance below which a named color looks too similar to a palette entry. */
const MIN_SEPARATION = 0.05;
/** Keep repeated requests useful by generating colors when fewer named ones remain. */
const MIN_CHOICES = 4;

/** Distinguish seeds that follow the theme from fixed hex values. */
function isThemeToken(seed: ColorSeed): seed is ThemeColorToken {
	return seed.startsWith('--');
}

/** Measure straight-line OKLab distance. */
function labDistance(left: Lab, right: Lab): number {
	return Math.hypot(
		left[0] - right[0],
		left[1] - right[1],
		left[2] - right[2],
	);
}

/** Adapt color to mode's default surface exactly as icons are; the adjusted value is what users compare. */
function renderIn(color: Rgba, mode: AppearanceMode): Lab | null {
	const hex = adaptColor(color, SURFACES[mode], INDICATOR_CONTRAST);
	const lch = hex && toOklch(parseColor(hex)!);
	return lch
		? [lch.l, lch.c * Math.cos(lch.h), lch.c * Math.sin(lch.h)]
		: null;
}

/** Render a color whose value may differ by appearance; unusable values make it unavailable. */
function render(dark: string, light = dark): Rendered | null {
	const darkColor = parseColor(dark);
	const lightColor = parseColor(light);
	if (darkColor?.a !== 1 || lightColor?.a !== 1) return null;
	const darkLab = renderIn(darkColor, 'dark');
	const lightLab = renderIn(lightColor, 'light');
	return darkLab && lightLab ? { dark: darkLab, light: lightLab } : null;
}

/** Measure left and right in whichever appearance makes them look most alike. */
function separation(left: Rendered, right: Rendered): number {
	return Math.min(
		labDistance(left.dark, right.dark),
		labDistance(left.light, right.light),
	);
}

/** Find color's distance to its closest entry in palette; an empty palette is infinitely far. */
function nearest(color: Rendered, palette: readonly Rendered[]): number {
	return Math.min(...palette.map((entry) => separation(color, entry)));
}

/** Pair suggestions with their rendered colors, dropping any that cannot be displayed. */
function candidates(suggestions: readonly ColorSuggestion[]): Candidate[] {
	return suggestions.flatMap((suggestion) => {
		const rendered = render(suggestion.hex);
		return rendered ? [{ ...suggestion, rendered }] : [];
	});
}

/** Order the entries of named that are clearly separate from palette, farthest first. */
function distinct(
	named: readonly ColorSuggestion[],
	palette: readonly Rendered[],
): Candidate[] {
	return candidates(named)
		.map((candidate) => ({
			candidate,
			distance: nearest(candidate.rendered, palette),
		}))
		.filter(({ distance }) => distance >= MIN_SEPARATION)
		.sort((left, right) => right.distance - left.distance)
		.map(({ candidate }) => candidate);
}

/** Pick up to count generated colors, each the farthest remaining from palette and earlier picks. */
function generate(palette: readonly Rendered[], count: number): Candidate[] {
	if (count <= 0) return [];
	const grid: ColorSuggestion[] = [];
	for (const l of [0.55, 0.65, 0.75, 0.85])
		for (const c of [0.08, 0.14, 0.2])
			for (let degree = 0; degree < 360; degree += 15) {
				const color = fromOklch({ l, c, h: (degree * Math.PI) / 180 });
				const hex = color && toHex(color);
				if (hex) grid.push({ hex });
			}
	const pool = candidates(grid).map((candidate) => ({
		candidate,
		distance: nearest(candidate.rendered, palette),
	}));
	const picks: Candidate[] = [];
	while (picks.length < count) {
		const best = pool.reduce((left, right) =>
			right.distance > left.distance ? right : left,
		);
		if (best.distance <= 0) break;
		const pick = best.candidate;
		picks.push(pick);
		for (const entry of pool)
			entry.distance = Math.min(
				entry.distance,
				separation(entry.candidate.rendered, pick.rendered),
			);
	}
	return picks;
}

/**
 * Rank new palette seeds, best first, by how far they stay from the colors in palette. resolve
 * supplies live theme values, which apply to the current mode only; the other appearance uses
 * Obsidian's defaults. Distinct vivid names precede muted ones, and generated, unnamed colors
 * follow only when few names remain. Seeds may still need contrast adaptation when rendered.
 */
export function suggestColors(
	palette: readonly ColorSeed[],
	resolve: SeedHexResolver,
	mode: AppearanceMode | null,
): ColorSuggestion[] {
	const existing = palette.flatMap((seed) => {
		if (!isThemeToken(seed)) return render(seed) ?? [];
		const live = resolve(seed);
		const { dark, light } = THEME_DEFAULTS[seed];
		return (
			render(
				(mode === 'dark' && live) || dark,
				(mode === 'light' && live) || light,
			) ?? []
		);
	});
	const named = [...distinct(VIVID, existing), ...distinct(MUTED, existing)];
	const generated = generate(
		[...existing, ...named.map(({ rendered }) => rendered)],
		MIN_CHOICES - named.length,
	);
	return [...named, ...generated];
}
