import type { App, Plugin } from 'obsidian';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage, t } from '../../src/i18n';
import { en } from '../../src/i18n/en';
import { es } from '../../src/i18n/es';
import { assignFolder } from '../../src/model/changes';
import { defaultSettings } from '../../src/model/settings';
import type { ColorSettings } from '../../src/model/types';
import { SettingsStore } from '../../src/settings/store';
import { ColorWorkflow } from '../../src/settings/workflow';
import { FolderChooser } from '../../src/ui/folder-chooser';
import { registerColorControls } from '../../src/ui/register';
import { ColorSettingsTab } from '../../src/ui/settings-tab';
import { installObsidianDom, requireElement } from '../fixtures/dom-support';
import { Notice, TFolder } from '../fixtures/obsidian';
import { MemorySettings } from '../fixtures/settings';
import { SettingGroup } from '../fixtures/ui-controls';

const SPANISH_NAMES = 'Rojo Naranja Amarillo Verde Cian Azul Morado Rosa'.split(
	' ',
);

let restoreDom: () => void;
const cleanups: (() => void)[] = [];
beforeEach(() => {
	restoreDom = installObsidianDom();
});
afterEach(() => {
	setLanguage('en');
	for (const cleanup of cleanups.splice(0).reverse()) cleanup();
	document.body.replaceChildren();
	restoreDom();
});

/** List every text in messages by key, calling parameterized texts with recognizable values. */
function texts(messages: object): [key: string, text: string][] {
	return Object.entries(messages).flatMap(([key, value]) => {
		if (typeof value === 'string') return [[key, value]];
		if (typeof value === 'function')
			return [
				[key, (value as (...v: string[]) => string)('First', 'Second')],
			];
		return texts(value as object).map(([name, text]): [string, string] => [
			`${key}.${name}`,
			text,
		]);
	});
}

/** Collect what a person reads or hears under root: text, labels, tooltips and placeholders. */
function readableTexts(root: ParentNode): string[] {
	return [...root.querySelectorAll('*')].flatMap((element) => [
		...[...element.childNodes]
			.filter((node) => node.nodeType === Node.TEXT_NODE)
			.map((node) => node.textContent ?? ''),
		...['aria-label', 'title', 'placeholder'].map(
			(name) => element.getAttribute(name) ?? '',
		),
	]);
}

/** Load data into the workflow shared by dialogs, commands and settings; Projects is the only existing folder. */
async function fixture(data: unknown = null) {
	const app = {
		workspace: { on: () => () => {} },
		vault: {
			getAllFolders: () => [new TFolder('Projects')],
			getAbstractFileByPath: (path: string) =>
				path === 'Projects' ? new TFolder(path) : null,
		},
	} as unknown as App;
	const storage = new MemorySettings(data);
	const store = new SettingsStore(storage);
	await store.reload();
	const workflow = new ColorWorkflow(app, store);
	cleanups.push(() => {
		workflow.dispose();
		store.dispose();
	});
	return { app, storage, store, workflow };
}

/** Read displayed palette names in order. */
function names(settings: ColorSettings): string[] {
	return settings.palette.map(({ name }) => name);
}

/** Rename the color with id in settings, as the color editor does. */
function renamed(settings: ColorSettings, id: string, name: string) {
	return {
		...settings,
		palette: settings.palette.map((color) =>
			color.id === id ? { ...color, name } : color,
		),
	};
}

describe('interface language', () => {
	it.each([
		['es', 'Cancelar'],
		['ES', 'Cancelar'],
		['es-MX', 'Cancelar'],
		['es_419', 'Cancelar'],
		['en', 'Cancel'],
		['en-GB', 'Cancel'],
		['fr', 'Cancel'],
		['est', 'Cancel'],
		['', 'Cancel'],
	])('shows language code "%s" as %s', (code, cancel) => {
		setLanguage(code);
		expect(t().cancel).toBe(cancel);
	});

	it('translates every text and keeps its values', () => {
		// These words are the same in both languages.
		const shared = new Set([
			'numberedColor',
			'suggestedNames.Magenta',
			'suggestedNames.Coral',
		]);
		const spanish = new Map(texts(es));
		for (const [key, english] of texts(en)) {
			const text = spanish.get(key) ?? '';
			expect(text.trim(), key).not.toBe('');
			if (!shared.has(key)) expect(text, key).not.toBe(english);
			for (const value of ['First', 'Second'])
				expect(text.includes(value), key).toBe(english.includes(value));
		}
	});

	it.each([
		['en', en],
		['es', es],
	])('names the real save button in %s instructions', (_code, messages) => {
		for (const guidance of [messages.saveFailed(''), messages.unsavedKept])
			expect(guidance).toContain(messages.retrySaving);
	});

	it('counts folders naturally in the removal warning', () => {
		expect(es.removeEffect(1)).toMatch(/asignado a 1 carpeta\./);
		expect(es.removeEffect(3)).toMatch(/asignado a 3 carpetas\./);
		expect(en.removeEffect(1)).toContain('This color is set on 1 folder.');
		expect(en.removeEffect(3)).toContain('This color is set on 3 folders.');
	});

	it('announces a suggested color with or without a name', () => {
		expect(es.suggestedColor('Celeste', '#32aef5')).toBe(
			'Color sugerido: Celeste, #32aef5.',
		);
		expect(es.suggestedColor(null, '#32aef5')).toBe(
			'Color sugerido: #32aef5.',
		);
		expect(en.suggestedColor(null, '#32aef5')).toBe(
			'Suggested color, #32aef5.',
		);
	});
});

describe('Spanish controls', () => {
	beforeEach(() => setLanguage('es'));

	it('leaves no English text in settings or dialogs', async () => {
		// Placeholders match any value, so "Edit Rojo" counts as English too.
		const english = texts(en)
			.map(([, text]) => text)
			.filter((text) => !['Color', 'Coral', 'Magenta'].includes(text))
			.map(
				(text) =>
					new RegExp(
						`^${text
							.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
							.replace(/First|Second/g, '.+')}$`,
					),
			);
		const { app, workflow, store } = await fixture({
			...assignFolder(defaultSettings(), 'Projects', 'red'),
		});
		await store.setAssignment('Archive', 'blue');
		const tab = new ColorSettingsTab({ app } as Plugin, workflow);
		cleanups.push(() => tab.hide());
		for (const { heading, items } of tab.getSettingDefinitions()) {
			const group = new SettingGroup(tab.containerEl).setHeading(
				heading ?? '',
			);
			for (const item of items ?? [])
				group.addSetting((setting) => {
					if (!('render' in item) || !item.render)
						throw new Error('Expected a custom-rendered setting.');
					setting
						.setName(item.name)
						.setDesc(
							typeof item.desc === 'string' ? item.desc : '',
						);
					item.render(setting, group);
				});
		}
		document.body.append(tab.containerEl);
		document.body.append(new FolderChooser(workflow).inputEl);
		const color = store.settings.palette[0]!;
		for (const open of [
			() => workflow.openAssignment('Projects'),
			() => workflow.managePalette(),
			() => workflow.editColor(),
			() => workflow.editColor(color),
			() => workflow.removeColor(color.id),
		])
			open();
		const shown = readableTexts(document).filter((text) => text.trim());
		expect(shown).toEqual(
			expect.arrayContaining([
				'Colorear íconos de carpetas y archivos',
				'Cambiar el color de Projects',
				'Azul · Carpeta no encontrada',
				'Elija una carpeta…',
				'Administrar paleta',
				'Editar color',
				'¿Quiere eliminar Rojo de la paleta?',
			]),
		);
		expect(
			shown.filter((text) =>
				english.some((pattern) => pattern.test(text)),
			),
		).toEqual([]);
	});

	it('keeps focus keys independent of the language', async () => {
		const { workflow } = await fixture();
		workflow.managePalette();
		for (const [key, label] of [
			['edit-red', 'Editar Rojo'],
			['delete-red', 'Eliminar Rojo'],
		])
			expect(
				requireElement(
					document,
					`[data-cfft-focus="${key}"]`,
				).getAttribute('aria-label'),
			).toBe(label);
	});

	it('suggests Spanish names', async () => {
		const { workflow } = await fixture();
		workflow.editColor();
		const suggest = requireElement<HTMLButtonElement>(
			document,
			'.cfft-suggest-color',
		);
		expect(suggest.textContent).toBe('Sugerir color');
		const suggested = Array.from({ length: 15 }, () => {
			suggest.click();
			return ['Nombre del color', 'Color hexadecimal'].map(
				(label) =>
					requireElement<HTMLInputElement>(
						document,
						`[aria-label="${label}"]`,
					).value,
			);
		});
		expect(Object.fromEntries(suggested)).toEqual({
			Magenta: '#c13ad9',
			Índigo: '#5a5ac4',
			Celeste: '#32aef5',
			Esmeralda: '#129e71',
			'Rosa intenso': '#ee7392',
			Coral: '#ff6c4f',
			Lima: '#9fbe00',
			Marrón: '#925b25',
			Vino: '#a6344a',
			Pizarra: '#687c99',
			'Verde bosque': '#4d7c49',
			Arena: '#d4b892',
			Lavanda: '#a9a6f1',
			Salvia: '#789d81',
			Malva: '#a77696',
		});
	});

	it('translates commands and menus while keeping command IDs', async () => {
		const { app, store } = await fixture();
		const commands: { id: string; name: string }[] = [];
		const titles: string[] = [];
		const item = {
			setTitle: (title: string) => (titles.push(title), item),
			setIcon: () => item,
			setDisabled: () => item,
			onClick: () => item,
		};
		app.workspace.on = vi.fn(
			(_name: string, callback: (...args: unknown[]) => void) => {
				callback(
					{
						addItem: (add: (value: typeof item) => void) =>
							add(item),
					},
					new TFolder('Projects'),
				);
				return {};
			},
		);
		registerColorControls(
			{
				app,
				addSettingTab: () => {},
				addCommand: (command: { id: string; name: string }) =>
					commands.push(command),
				register: (cleanup: () => void) => cleanups.push(cleanup),
				registerEvent: () => {},
			} as unknown as Plugin,
			store,
		);
		expect(commands.map(({ id, name }) => [id, name])).toEqual([
			['set-folder-color', 'Elegir color de carpeta…'],
			['manage-palette', 'Administrar paleta'],
		]);
		expect(titles).toEqual([
			'Elegir color de carpeta…',
			'Usar color heredado',
		]);
	});

	it('explains a failed save in Spanish', async () => {
		const { storage, workflow } = await fixture(
			assignFolder(defaultSettings(), 'Projects', 'red'),
		);
		storage.saveData.mockRejectedValueOnce(new Error('ENOSPC'));
		Notice.messages.length = 0;
		await workflow.clearFromMenu('Projects');
		expect(Notice.messages).toEqual([
			'No se pudieron actualizar los colores. ENOSPC Los cambios se conservan por ahora. Inténtelo de nuevo o seleccione «Guardar de nuevo» en los ajustes antes de cerrar Obsidian.',
		]);
	});
});

describe('built-in color names', () => {
	/** Read the names shown in the palette dialog, in order. */
	function shownNames(workflow: ColorWorkflow): string[] {
		workflow.managePalette();
		return [...document.querySelectorAll('.cfft-color-name')].map(
			(element) => element.textContent ?? '',
		);
	}
	/** Edit the color with id through its dialog; empty fields keep their current value. */
	async function edit(
		{ store, workflow }: Awaited<ReturnType<typeof fixture>>,
		id: string,
		{ name = '', hex = '' },
	) {
		workflow.editColor(
			store.settings.palette.find((color) => color.id === id),
		);
		for (const [label, value] of [
			[t().colorName, name],
			[t().hexColor, hex],
		]) {
			if (!value) continue;
			const input = requireElement<HTMLInputElement>(
				document,
				`[aria-label="${label}"]`,
			);
			input.value = value;
			input.dispatchEvent(new Event('input'));
		}
		requireElement<HTMLButtonElement>(
			document,
			'.cfft-dialog-actions .mod-cta',
		).click();
		await store.flush();
	}
	/** Show the same stored data in another language, as a restart would. */
	async function restart(language: string, data: unknown) {
		document.body.replaceChildren();
		setLanguage(language);
		return fixture(data);
	}

	it('shows untouched names in Spanish and stores them in English', async () => {
		setLanguage('es');
		const { storage, store, workflow } = await fixture(defaultSettings());
		expect(shownNames(workflow)).toEqual(SPANISH_NAMES);
		expect(store.hasUnsavedChanges).toBe(false);
		expect(storage.saveData).not.toHaveBeenCalled();
		await store.setAssignment('Projects', 'red');
		expect(storage.saves).toEqual([
			assignFolder(defaultSettings(), 'Projects', 'red'),
		]);
	});

	it('keeps the stored name when only the hex value changes', async () => {
		setLanguage('es');
		const spanish = await fixture();
		await edit(spanish, 'red', { hex: '#123456' });
		expect(spanish.storage.saves[0]?.palette[0]).toEqual({
			id: 'red',
			name: 'Red',
			seed: '#123456',
		});
	});

	it.each(['Rojo', 'Trabajo'])(
		'keeps "%s", typed in English, after changes made in Spanish',
		async (name) => {
			const english = await fixture();
			await edit(english, 'red', { name });
			const spanish = await restart('es', english.storage.data);
			expect(shownNames(spanish.workflow)[0]).toBe(name);
			await spanish.store.setColoring('text', true);
			const again = await restart('en', spanish.storage.data);
			expect(shownNames(again.workflow)[0]).toBe(name);
		},
	);

	it('treats the original English name as the default name at once', async () => {
		setLanguage('es');
		const spanish = await fixture(
			renamed(defaultSettings(), 'red', 'Trabajo'),
		);
		await edit(spanish, 'red', { name: 'Red' });
		expect(shownNames(spanish.workflow)[0]).toBe('Rojo');
		await spanish.store.setColoring('text', true);
		expect(names(spanish.store.settings)[0]).toBe('Red');
	});

	it('explains why a hidden English name cannot be used', async () => {
		setLanguage('es');
		const { storage, store } = await fixture();
		const custom = { id: 'custom-1', seed: '#aa1122' } as const;
		await expect(
			store.putColor({ ...custom, name: 'Red' }),
		).rejects.toThrow('«Red» es el nombre en inglés de «Rojo».');
		await expect(
			store.putColor({ ...custom, name: 'rojo' }),
		).rejects.toThrow('Ya existe un color llamado «Rojo».');
		expect(storage.saves).toEqual([]);
		// Once the built-in color has another name, its English name is free.
		await store.putColor({ ...defaultSettings().palette[0]!, name: 'Uno' });
		await store.putColor({ ...custom, name: 'Red' });
		expect(names(store.settings)).toContain('Red');
	});

	it('never shows the same name twice and leaves both colors editable', async () => {
		setLanguage('es');
		const spanish = await fixture({
			...defaultSettings(),
			palette: [
				...defaultSettings().palette,
				{ id: 'custom-1', name: 'rojo', seed: '#aa1122' },
			],
		});
		expect(shownNames(spanish.workflow)).toEqual([
			'Red',
			...SPANISH_NAMES.slice(1),
			'rojo',
		]);
		document.body.replaceChildren();
		await edit(spanish, 'custom-1', { hex: '#aa1133' });
		document.body.replaceChildren();
		await edit(spanish, 'red', { hex: '#aa1144' });
		expect(spanish.storage.saves[1]?.palette).toEqual([
			{ id: 'red', name: 'Red', seed: '#aa1144' },
			...defaultSettings().palette.slice(1),
			{ id: 'custom-1', name: 'rojo', seed: '#aa1133' },
		]);
	});

	it('notices an external rename that reads the same in Spanish', async () => {
		setLanguage('es');
		const { storage, store } = await fixture(defaultSettings());
		storage.data = renamed(defaultSettings(), 'red', 'Rojo');
		await store.setAssignment('Projects', 'blue');
		expect(names(storage.saves[0]!)[0]).toBe('Rojo');
	});

	it('translates the defaults shown while saved data is protected', async () => {
		setLanguage('es');
		const { store, workflow } = await fixture({ schemaVersion: 99 });
		expect(store.writable).toBe(false);
		expect(shownNames(workflow)).toEqual(SPANISH_NAMES);
	});
});
