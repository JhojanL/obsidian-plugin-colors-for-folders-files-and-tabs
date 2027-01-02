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
		const english = new Set(
			texts(en)
				.map(([, text]) => text)
				.filter(
					(text) => !['Color', 'Coral', 'Magenta'].includes(text),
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
		expect(shown.filter((text) => english.has(text))).toEqual([]);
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
			return requireElement<HTMLInputElement>(
				document,
				'[aria-label="Nombre del color"]',
			).value;
		});
		expect(suggested.sort()).toEqual(
			Object.values(es.suggestedNames).sort(),
		);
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

describe('default color names', () => {
	it('translates untouched names without saving or marking changes', async () => {
		setLanguage('es');
		const { storage, store } = await fixture(defaultSettings());
		expect(names(store.settings)).toEqual(SPANISH_NAMES);
		expect(store.hasUnsavedChanges).toBe(false);
		expect(storage.saveData).not.toHaveBeenCalled();
	});

	it.each([
		['a first installation', null],
		['existing settings', defaultSettings()],
	])('saves the same names as English for %s', async (_case, data) => {
		setLanguage('es');
		const { storage, store } = await fixture(data);
		await store.setAssignment('Projects', 'red');
		expect(storage.saves).toEqual([
			assignFolder(defaultSettings(), 'Projects', 'red'),
		]);
		expect(names(store.settings)).toEqual(SPANISH_NAMES);
		expect(store.hasUnsavedChanges).toBe(false);
		setLanguage('en');
		await store.reload();
		expect(names(store.settings)).toEqual(names(defaultSettings()));
	});

	it('keeps names the user chose, in either language', async () => {
		const chosen = renamed(defaultSettings(), 'red', 'Trabajo');
		setLanguage('es');
		const { storage, store } = await fixture(chosen);
		expect(names(store.settings)[0]).toBe('Trabajo');
		await store.putColor({ id: 'blue', name: 'Mar', seed: '#1133aa' });
		expect(storage.saves[0]?.palette.map(({ name }) => name)).toEqual(
			'Trabajo Orange Yellow Green Cyan Mar Purple Pink'.split(' '),
		);
		setLanguage('en');
		const spanishByHand = await fixture(
			renamed(defaultSettings(), 'red', 'Rojo'),
		);
		expect(names(spanishByHand.store.settings)[0]).toBe('Rojo');
	});

	it('never shows or saves the same name twice', async () => {
		const custom = {
			id: 'custom-1',
			name: 'rojo',
			seed: '#aa1122',
		} as const;
		setLanguage('es');
		const existing = await fixture({
			...defaultSettings(),
			palette: [...defaultSettings().palette, custom],
		});
		expect(names(existing.store.settings)).toEqual([
			'Red',
			...SPANISH_NAMES.slice(1),
			'rojo',
		]);
		const { storage, store } = await fixture();
		await expect(store.putColor(custom)).rejects.toThrow(
			'Ya existe un color llamado «Rojo».',
		);
		await store.putColor({ ...custom, name: 'Red' });
		const saved = storage.saves[0]!.palette.map(({ name }) => name);
		expect(new Set(saved).size).toBe(saved.length);
		await store.reload();
		expect(names(store.settings)).toEqual([...SPANISH_NAMES, 'Red']);
	});

	it('translates the defaults shown while saved data is protected', async () => {
		setLanguage('es');
		const { store } = await fixture({ schemaVersion: 99 });
		expect(store.writable).toBe(false);
		expect(names(store.settings)).toEqual(SPANISH_NAMES);
	});
});
