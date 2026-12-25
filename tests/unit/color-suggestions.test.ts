import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/color/contrast';
import { ColorEngine } from '../../src/color/engine';
import { toOklch } from '../../src/color/oklch';
import { parseColor, type Rgba } from '../../src/color/rgba';
import { suggestColors, type ColorSuggestion } from '../../src/color/suggest';
import { THEME_COLOR_TOKENS, type ColorSeed } from '../../src/model/types';

// Independent fixtures from the Default-theme CLI measurements, not generator constants.
const surfaces = {
	dark: ['#1c1c1c', '#282828'],
	light: ['#ffffff', '#f6f6f6'],
} as const;
const themeHexes = {
	dark: '#fb464c #e9973f #e0de71 #44cf6e #53dfdd #027aff #a882ff #fa99cd',
	light: '#e93147 #ec7500 #e0ac00 #08b94e #00bfbc #086ddd #7852ee #d53984',
} as const;
type Mode = keyof typeof surfaces;
const modes = ['dark', 'light'] as const;
const engine = new ColorEngine();

/** Resolve seed as the Default theme does in mode; hex seeds are the same in both. */
function themeHex(seed: ColorSeed, mode: Mode): string {
	const index = THEME_COLOR_TOKENS.findIndex((token) => token === seed);
	return index < 0 ? seed : themeHexes[mode].split(' ')[index]!;
}

/** Decode hex as an opaque fixture instead of skipping assertions on invalid values. */
function color(hex: string | null | undefined): Rgba {
	const parsed = hex ? parseColor(hex) : null;
	if (parsed?.a !== 1) throw new Error(`Invalid opaque color: ${hex}`);
	return parsed;
}

/** Produce the icon color users see for seed through the production engine. */
function renderedIcon(
	seed: ColorSeed,
	mode: Mode,
	surface: string,
	relativeDepth = 0,
	role: 'folder' | 'file' = 'folder',
): Rgba {
	return color(
		engine.render(
			{
				color: { id: 'color', name: 'Color', seed },
				assignedPath: 'Projects',
				relativeDepth,
				role,
			},
			role,
			{
				mode,
				revision: 0,
				seed: color(themeHex(seed, mode)),
				surface: color(surface),
				state: 'normal',
			},
			'icon',
		)?.icon,
	);
}

/** Measure how alike two seeds look in the appearance where they are closest. */
function separation(left: ColorSeed, right: ColorSeed): number {
	return Math.min(
		...modes.map((mode) => {
			const [a, b] = [left, right].map((seed) =>
				toOklch(renderedIcon(seed, mode, surfaces[mode][1]))!,
			);
			return Math.hypot(
				a!.l - b!.l,
				a!.c * Math.cos(a!.h) - b!.c * Math.cos(b!.h),
				a!.c * Math.sin(a!.h) - b!.c * Math.sin(b!.h),
			);
		}),
	);
}

/** Suggest for palette while the Default theme is showing mode. */
function suggest(
	palette: readonly ColorSeed[],
	mode: Mode = 'dark',
): ColorSuggestion[] {
	return suggestColors(palette, (seed) => themeHex(seed, mode), mode);
}

/** Apply the first suggestion count times, as a user repeatedly adding colors would. */
function addSuggestions(count: number, mode: Mode) {
	const palette: ColorSeed[] = [...THEME_COLOR_TOKENS];
	return Array.from({ length: count }, () => {
		const suggestion = suggest(palette, mode)[0]!;
		const closest = Math.min(
			...palette.map((seed) => separation(seed, suggestion.hex)),
		);
		palette.push(suggestion.hex);
		return { ...suggestion, closest };
	});
}

describe('suggested colors', () => {
	it.each(modes)(
		'offers every named color, then generated ones, all distinct in both appearances (%s active)',
		(mode) => {
			const added = addSuggestions(22, mode);
			const names = added.flatMap(({ name }) => name ?? []);
			expect(names).toHaveLength(15);
			expect(new Set(names).size).toBe(15);
			expect(added.slice(15).every(({ name }) => !name)).toBe(true);
			for (const { hex, closest } of added) {
				expect(hex).toMatch(/^#[\da-f]{6}$/);
				expect(closest).toBeGreaterThanOrEqual(0.06);
			}
		},
	);

	it('ranks the same way whichever appearance is active', () => {
		expect(suggest(THEME_COLOR_TOKENS, 'light')).toEqual(
			suggest(THEME_COLOR_TOKENS, 'dark'),
		);
	});

	it('offers vivid colors before muted ones, farthest from the palette first', () => {
		const suggestions = suggest(THEME_COLOR_TOKENS);
		const chroma = suggestions.map(({ hex }) => toOklch(color(hex))!.c);
		const vivid = chroma.slice(0, 7);
		expect(Math.min(...vivid)).toBeGreaterThan(0.12);
		const distances = suggestions
			.slice(0, 7)
			.map(({ hex }) =>
				Math.min(
					...THEME_COLOR_TOKENS.map((seed) => separation(seed, hex)),
				),
			);
		expect(distances).toEqual([...distances].sort((a, b) => b - a));
	});

	it('renders every suggestion at 3:1 icon contrast for each depth, role and Default surface', () => {
		const suggestions = addSuggestions(19, 'dark');
		for (const { hex } of suggestions)
			for (const mode of modes)
				for (const surface of surfaces[mode])
					for (const depth of [0, 1, 2, 3])
						for (const role of ['folder', 'file'] as const)
							expect(
								contrastRatio(
									renderedIcon(
										hex,
										mode,
										surface,
										depth,
										role,
									),
									color(surface),
								),
							).toBeGreaterThanOrEqual(3);
	});

	it('withholds named colors that resemble a custom color, not only exact matches', () => {
		const names = (palette: readonly ColorSeed[]) =>
			suggest(palette).map(({ name }) => name);
		expect(names([])).toContain('Magenta');
		expect(names(['#c43dd6'])).not.toContain('Magenta');
		expect(names(['#c43dd6'])).toContain('Sky');
	});

	it('compares live theme values in the active appearance only', () => {
		// A custom dark theme whose red looks like the Sky suggestion.
		const names = (mode: Mode | null) =>
			suggestColors(['--color-red'], () => '#32aef5', mode).map(
				({ name }) => name,
			);
		expect(names('dark')).not.toContain('Sky');
		expect(names('light')).not.toContain('Sky');
		expect(names(null)).toContain('Sky');
	});

	it('falls back to Default theme values when live ones are unavailable', () => {
		expect(suggestColors(THEME_COLOR_TOKENS, () => null, 'dark')).toEqual(
			suggest(THEME_COLOR_TOKENS),
		);
	});

	it('keeps several generated choices, distinct from each other, once names run out', () => {
		const palette: ColorSeed[] = [
			...THEME_COLOR_TOKENS,
			...addSuggestions(15, 'dark').map(({ hex }) => hex),
		];
		const suggestions = suggest(palette);
		expect(suggestions).toHaveLength(4);
		for (const [index, { name, hex }] of suggestions.entries()) {
			expect(name).toBeUndefined();
			const others = [
				...palette,
				...suggestions.slice(0, index).map((entry) => entry.hex),
			];
			expect(
				Math.min(...others.map((seed) => separation(seed, hex))),
			).toBeGreaterThanOrEqual(0.06);
		}
	});
});
