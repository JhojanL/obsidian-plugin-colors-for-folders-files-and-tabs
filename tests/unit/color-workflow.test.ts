import type { App } from 'obsidian';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assignFolder } from '../../src/model/changes';
import { defaultSettings } from '../../src/model/settings';
import { SettingsStore } from '../../src/settings/store';
import { ColorWorkflow } from '../../src/settings/workflow';
import { readColorDraft } from '../../src/ui/color-draft';
import { FolderChooser } from '../../src/ui/folder-chooser';
import { TFile, TFolder } from '../fixtures/obsidian';
import { MemorySettings, deferred } from '../fixtures/settings';
import {
	installObsidianDom,
	requireElement,
	setHostStyles,
} from '../fixtures/dom-support';

let restoreDom: () => void;
const cleanups: (() => void)[] = [];
beforeEach(() => {
	restoreDom = installObsidianDom();
});
afterEach(() => {
	for (const cleanup of cleanups.splice(0).reverse()) cleanup();
	document.body.replaceChildren();
	restoreDom();
});

/** Create metadata-only host services using stored data (null uses defaults); register store/dialog cleanup after each test. */
async function fixture(data: unknown = null) {
	const files = [
		new TFolder('/'),
		new TFolder('Projects'),
		new TFolder('Projects/Empty'),
		new TFolder('Archive'),
		new TFile('Projects/Note.md'),
	];
	const workspace = {
		on: vi.fn((_event: string, _callback: () => void) => () => {}),
	};
	const app = {
		workspace,
		vault: {
			getAllFolders: () =>
				files.filter((file) => file instanceof TFolder),
			getAbstractFileByPath: (path: string) =>
				files.find((file) => file.path === path) ?? null,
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
	return { app, files, storage, store, workflow, workspace };
}

/** Require the most recently opened dialog's button with visible text name. */
function button(name: string): HTMLButtonElement {
	const matches = Array.from(
		document.querySelectorAll<HTMLButtonElement>('button'),
	).filter((element) => element.textContent === name);
	const found = matches.pop();
	if (!found) throw new Error(`Missing button: ${name}`);
	return found;
}

/** Set value on the latest input labeled name and dispatch its public input event for draft synchronization. */
function input(name: string, value: string): HTMLInputElement {
	const matches = Array.from(
		document.querySelectorAll<HTMLInputElement>('input'),
	).filter((element) => element.getAttribute('aria-label') === name);
	const found = matches.pop();
	if (!found) throw new Error(`Missing input: ${name}`);
	found.value = value;
	found.dispatchEvent(new Event('input', { bubbles: true }));
	return found;
}

describe('custom color input', () => {
	it('shows Suggest color only in Add color, before Cancel and the Apply CTA', async () => {
		const { workflow, store } = await fixture();
		workflow.editColor();
		const actions = requireElement(document, '.cfft-dialog-actions');
		expect(
			[...actions.querySelectorAll('button')].map(
				(element) => element.textContent,
			),
		).toEqual(['Suggest color', 'Cancel', 'Apply']);
		expect(button('Suggest color').classList.contains('mod-cta')).toBe(
			false,
		);
		expect(button('Apply').classList.contains('mod-cta')).toBe(true);
		expect(
			[...actions.querySelectorAll('button')].map(
				(element) => element.tabIndex,
			),
		).toEqual([0, 0, 0]);
		button('Cancel').click();
		workflow.editColor(store.settings.palette[0]);
		expect(
			[...document.querySelectorAll('.cfft-dialog-actions button')].map(
				(element) => element.textContent,
			),
		).toEqual(['Cancel', 'Apply']);
	});
	it('fills a blank name, synchronizes hex/picker/preview, retains focus and saves only on Apply', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.editColor();
		const name = input('Color name', '  ');
		const suggest = button('Suggest color');
		suggest.focus();
		suggest.click();
		const hex = requireElement<HTMLInputElement>(
			document,
			'[aria-label="Hex color"]',
		);
		const picker = requireElement<HTMLInputElement>(
			document,
			'[aria-label="Color picker"]',
		);
		expect(name.value).toBe('Magenta');
		expect(hex.value).toBe('#c13ad9');
		expect(picker.value).toBe(hex.value);
		for (const control of [name, hex, picker])
			expect(control.getAttribute('aria-invalid')).toBe('false');
		expect(document.activeElement).toBe(suggest);
		expect(document.querySelector('.cfft-color-preview')?.textContent).toBe(
			'Magenta',
		);
		expect(button('Apply').disabled).toBe(false);
		expect(storage.saveData).not.toHaveBeenCalled();
		button('Apply').click();
		await store.flush();
		const saved = store.settings.palette.find(
			(color) => color.name === 'Magenta',
		);
		expect(saved?.id).toMatch(/^custom-/);
		expect(saved?.seed).toBe('#c13ad9');
		expect(storage.saves[0]?.palette).toEqual(store.settings.palette);
		expect(document.querySelector('.cfft-modal')).toBeNull();
	});
	it('creates distinct color IDs where crypto.randomUUID is unavailable', async () => {
		vi.stubGlobal('crypto', {
			getRandomValues: crypto.getRandomValues.bind(crypto),
		});
		cleanups.push(() => vi.unstubAllGlobals());
		const { workflow, store } = await fixture();
		for (const [name, hex] of [
			['First', '#123456'],
			['Second', '#654321'],
		] as const) {
			workflow.editColor();
			input('Color name', name);
			input('Hex color', hex);
			button('Apply').click();
			await store.flush();
		}
		// Reading the file again rejects IDs that the settings format does not accept.
		await store.reload();
		expect(store.writable).toBe(true);
		// A repeated ID would replace the first color instead of adding the second.
		const added = store.settings.palette.filter(({ name }) =>
			['First', 'Second'].includes(name),
		);
		expect(added.map(({ name }) => name)).toEqual(['First', 'Second']);
		expect(new Set(added.map(({ id }) => id)).size).toBe(2);
	});
	it('changes the color and its generated name together on every click, then starts over', async () => {
		const { workflow } = await fixture();
		workflow.editColor();
		const name = input('Color name', '');
		const hex = requireElement<HTMLInputElement>(
			document,
			'[aria-label="Hex color"]',
		);
		const seen = Array.from({ length: 16 }, () => {
			button('Suggest color').click();
			expect(button('Apply').disabled).toBe(false);
			return `${name.value} ${hex.value}`;
		});
		expect(new Set(seen).size).toBe(15);
		expect(seen[15]).toBe(seen[0]);
	});
	it('preserves typed names both before and after a suggestion and announces name conflicts', async () => {
		const { workflow } = await fixture();
		workflow.editColor();
		const name = input('Color name', '  My chosen name  ');
		button('Suggest color').click();
		expect(name.value).toBe('  My chosen name  ');
		input('Color name', '');
		button('Suggest color').click();
		expect(name.value).toBe('Sky');
		input('Color name', ' red ');
		button('Suggest color').click();
		expect(name.value).toBe(' red ');
		expect(name.getAttribute('aria-invalid')).toBe('true');
		expect(
			document
				.getElementById(name.getAttribute('aria-describedby')!)
				?.getAttribute('role'),
		).toBe('status');
		expect(document.body.textContent).toContain(
			'A color named "Red" already exists.',
		);
		expect(button('Apply').disabled).toBe(true);
	});
	it('skips existing custom colors and numbers a suggested name that is already taken', async () => {
		const { workflow } = await fixture({
			...defaultSettings(),
			palette: [
				...defaultSettings().palette,
				{ id: 'same-color', name: 'Berry', seed: '#c13ad9' },
				{ id: 'same-name', name: 'sky', seed: '#111111' },
			],
		});
		workflow.editColor();
		const name = input('Color name', '');
		button('Suggest color').click();
		expect(name.value).toBe('Sky 2');
		expect(
			requireElement<HTMLInputElement>(
				document,
				'[aria-label="Hex color"]',
			).value,
		).toBe('#32aef5');
	});
	it('announces each suggestion and clears it once the color is edited by hand', async () => {
		const { workflow } = await fixture();
		workflow.editColor();
		const status = requireElement(document, '.cfft-suggestion-status');
		expect(status.getAttribute('role')).toBe('status');
		expect(status.textContent).toBe('');
		button('Suggest color').click();
		expect(status.textContent).toBe('Suggested Magenta, #c13ad9.');
		button('Suggest color').click();
		expect(status.textContent).toBe('Suggested Sky, #32aef5.');
		input('Hex color', '#123456');
		expect(status.textContent).toBe('');
		// A typed name stays in the field, so the announcement describes the color instead.
		const name = input('Color name', 'Client work');
		button('Suggest color').click();
		expect(name.value).toBe('Client work');
		expect(status.textContent).toBe('Suggested Magenta, #c13ad9.');
	});
	it('announces the numbered name when a suggested name is taken', async () => {
		const { workflow } = await fixture({
			...defaultSettings(),
			palette: [
				...defaultSettings().palette,
				{ id: 'same-name', name: 'magenta', seed: '#111111' },
			],
		});
		workflow.editColor();
		button('Suggest color').click();
		expect(
			requireElement(document, '.cfft-suggestion-status').textContent,
		).toBe('Suggested Magenta 2, #c13ad9.');
	});
	it('uses live theme values in the active appearance', async () => {
		const { workflow } = await fixture();
		document.body.classList.add('theme-dark');
		cleanups.push(() => document.body.classList.remove('theme-dark'));
		workflow.editColor();
		setHostStyles(requireElement(document, '.cfft-color-preview'), {
			'--color-cyan': '#c13ad9',
		});
		const name = input('Color name', '');
		button('Suggest color').click();
		expect(name.value).toBe('Sky');
		expect(button('Apply').disabled).toBe(false);
	});

	it.each(['#abc', '#12GG00', '#12345678', 'var(--color-red)', ''])(
		'rejects invalid hex %j without accepting alternate CSS syntax',
		(hex) => {
			expect(readColorDraft('custom-1', 'Valid name', hex)).toEqual({
				color: null,
				nameError: '',
				hexError:
					'Enter # followed by six hex digits, such as #8b6cef.',
			});
		},
	);
	it('normalizes both picker and text values through the same rule, and rejects whitespace names', () => {
		expect(
			readColorDraft('custom-1', '  Mine  ', ' #ABCDEF ').color,
		).toEqual({ id: 'custom-1', name: 'Mine', seed: '#abcdef' });
		expect(readColorDraft('custom-1', '  ', '#abcdef').nameError).toBe(
			'Enter a color name.',
		);
	});
	it('disables Apply for invalid input, shows inline errors, and discards canceled changes', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.editColor();
		expect(button('Apply').disabled).toBe(true);
		button('Apply').click();
		expect(document.activeElement?.getAttribute('aria-label')).toBe(
			'Color name',
		);
		input('Color name', '   ');
		expect(document.body.textContent).toContain('Enter a color name.');
		input('Color name', 'My color');
		expect(button('Apply').disabled).toBe(false);
		input('Hex color', '#oops');
		expect(button('Apply').disabled).toBe(true);
		button('Apply').click();
		expect(input('Hex color', '#oops').getAttribute('aria-invalid')).toBe(
			'true',
		);
		expect(document.body.textContent).toContain(
			'Enter # followed by six hex digits, such as',
		);
		button('Cancel').click();
		expect(store.settings.palette).toEqual(defaultSettings().palette);
		expect(storage.saveData).not.toHaveBeenCalled();
	});
	it.each([
		[
			'Sky blue',
			'#2468ac',
			'Color name',
			'A color named "Sky Blue" already exists.',
		],
		[
			'Different name',
			' #AABBCC ',
			'Hex color',
			'This color already exists as "Sky Blue".',
		],
		[
			'Different name',
			'#00C4C4',
			'Hex color',
			'This color already exists as "Cyan".',
		],
	])(
		'blocks duplicate %j / %j with a specific inline error',
		async (name, hex, field, error) => {
			const defaults = defaultSettings();
			const { workflow, store, storage } = await fixture({
				...defaults,
				palette: [
					...defaults.palette,
					{ id: 'sky', name: 'Sky Blue', seed: '#aabbcc' },
					{ id: 'gray', name: 'gris', seed: '#777777' },
					{ id: 'cafe', name: 'Café', seed: '#123456' },
				],
			});
			const before = store.settings;
			workflow.editColor();
			setHostStyles(
				requireElement<HTMLElement>(document, '.cfft-color-preview'),
				{
					'--color-cyan': '#00c4c4',
				},
			);
			input('Color name', name);
			input('Hex color', hex);
			const invalid = requireElement<HTMLInputElement>(
				document,
				`[aria-label="${field}"]`,
			);
			expect(invalid.getAttribute('aria-invalid')).toBe('true');
			expect(
				document.getElementById(
					invalid.getAttribute('aria-describedby')!,
				)?.textContent,
			).toBe(error);
			expect(button('Apply').disabled).toBe(true);
			button('Apply').click();
			await store.flush();
			expect(store.settings).toBe(before);
			expect(storage.saveData).not.toHaveBeenCalled();
			input('Color name', 'Available name');
			input('Hex color', '#2468ac');
			expect(button('Apply').disabled).toBe(false);
			expect(
				document.querySelectorAll('[aria-invalid="true"]'),
			).toHaveLength(0);
			button('Cancel').click();
		},
	);
	it('preserves trimmed display text through add/edit and keeps assignments by ID', async () => {
		const name = '  AzuL  marino  ';
		const { workflow, store } = await fixture();
		workflow.editColor();
		input('Color name', name);
		input('Hex color', '#AABBCC');
		button('Apply').click();
		await store.flush();
		const color =
			store.settings.palette[store.settings.palette.length - 1]!;
		expect(color.name).toBe(name.trim());
		expect(color.id).toMatch(/^custom-/);
		await workflow.assign('Projects', color.id);
		workflow.editColor(color);
		input('Color name', `  ${name.trim()}  `);
		input('Hex color', ' #AABBCC ');
		expect(button('Apply').disabled).toBe(false);
		button('Apply').click();
		await store.flush();
		expect(
			store.settings.palette.find((entry) => entry.id === color.id),
		).toEqual(color);
		expect(store.settings.assignments).toEqual({ Projects: color.id });
	});
	it('blocks duplicate picker values and synchronizes the hex field before validation', async () => {
		const { workflow } = await fixture({
			...defaultSettings(),
			palette: [{ id: 'sky', name: 'Sky Blue', seed: '#aabbcc' }],
		});
		workflow.editColor();
		input('Color name', 'Different name');
		const picker = input('Color picker', '#aabbcc');
		expect(
			document.querySelector<HTMLInputElement>('[aria-label="Hex color"]')
				?.value,
		).toBe('#aabbcc');
		expect(picker.getAttribute('aria-invalid')).toBe('true');
		expect(document.body.textContent).toContain(
			'This color already exists as "Sky Blue".',
		);
		expect(button('Apply').disabled).toBe(true);
		input('Color picker', '#2468ac');
		expect(picker.getAttribute('aria-invalid')).toBe('false');
		expect(button('Apply').disabled).toBe(false);
	});
	it('revalidates an open draft when the palette changes', async () => {
		const { workflow, store } = await fixture();
		workflow.editColor();
		input('Color name', 'Available name');
		input('Hex color', '#2468ac');
		expect(button('Apply').disabled).toBe(false);
		await store.putColor({
			id: 'incoming',
			name: 'AVAILABLE NAME',
			seed: '#123456',
		});
		expect(button('Apply').disabled).toBe(true);
		expect(document.body.textContent).toContain(
			'A color named "AVAILABLE NAME" already exists.',
		);
		await store.removeColor('incoming');
		expect(button('Apply').disabled).toBe(false);
	});
	it('revalidates built-in hex conflicts when theme CSS changes', async () => {
		const { workflow, workspace } = await fixture();
		workflow.editColor();
		const sample = requireElement<HTMLElement>(
			document,
			'.cfft-color-preview',
		);
		setHostStyles(sample, { '--color-cyan': '#00c4c4' });
		input('Color name', 'Available name');
		input('Hex color', '#2468ac');
		expect(button('Apply').disabled).toBe(false);
		setHostStyles(sample, { '--color-cyan': '#2468ac' });
		for (const [event, callback] of workspace.on.mock.calls)
			if (event === 'css-change') callback();
		expect(button('Apply').disabled).toBe(true);
		expect(document.body.textContent).toContain(
			'This color already exists as "Cyan".',
		);
		setHostStyles(sample, { '--color-cyan': '#00c4c4' });
		for (const [event, callback] of workspace.on.mock.calls)
			if (event === 'css-change') callback();
		expect(button('Apply').disabled).toBe(false);
	});
	it('synchronizes picker/hex, preserves a failed draft, and retries with the same stable color ID', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.editColor();
		input('Color name', 'My custom');
		input('Color picker', '#123456');
		expect(
			document.querySelector<HTMLInputElement>('[aria-label="Hex color"]')
				?.value,
		).toBe('#123456');
		storage.saveData.mockRejectedValueOnce(new Error('Disk unavailable'));
		button('Apply').click();
		await store.flush();
		expect(document.body.textContent).toContain(
			'Your changes are kept for now',
		);
		expect(document.querySelector('.cfft-modal')).not.toBeNull();
		const id = store.settings.palette.find(
			(color) => color.name === 'My custom',
		)?.id;
		expect(store.hasUnsavedChanges).toBe(true);
		button('Apply').click();
		await store.flush();
		expect(document.querySelector('.cfft-modal')).toBeNull();
		expect(
			store.settings.palette.filter((color) => color.id === id),
		).toEqual([{ id, name: 'My custom', seed: '#123456' }]);
		expect(storage.saves[0]?.palette).toEqual(store.settings.palette);
		expect(store.hasUnsavedChanges).toBe(false);
	});
	it('finishes a submitted save after closing the editor without restarting its appearance observers', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.editColor();
		input('Color name', 'Available name');
		input('Hex color', '#2468ac');
		const started = deferred<void>();
		const read = deferred<unknown>();
		storage.loadData.mockImplementationOnce(() => {
			started.resolve();
			return read.promise;
		});
		button('Apply').click();
		await started.promise;
		button('Cancel').click();
		const observe = vi.spyOn(window.MutationObserver.prototype, 'observe');
		read.resolve(null);
		await store.flush();
		expect(document.querySelector('.cfft-modal')).toBeNull();
		expect(
			store.settings.palette.find(
				(color) => color.name === 'Available name',
			)?.seed,
		).toBe('#2468ac');
		expect(observe).not.toHaveBeenCalled();
	});
	it('retains a theme token on name-only edits and changes to hex only when a color input is edited', async () => {
		const { workflow, store } = await fixture();
		workflow.editColor(store.settings.palette[0]);
		input('Color name', 'Theme red renamed');
		button('Apply').click();
		await store.flush();
		expect(store.settings.palette[0]?.seed).toBe('--color-red');
		workflow.editColor(store.settings.palette[0]);
		input('Hex color', '#abcdef');
		button('Apply').click();
		await store.flush();
		expect(store.settings.palette[0]).toEqual({
			id: 'red',
			name: 'Theme red renamed',
			seed: '#abcdef',
		});
	});
});

describe('folder assignment and palette management', () => {
	it('keeps a missing-folder rejection separate from unsaved persistence', async () => {
		const { workflow, store, storage, files } = await fixture();
		workflow.openAssignment('Projects');
		requireElement<HTMLButtonElement>(
			document,
			'[aria-label="Purple"]',
		).click();
		files.splice(
			files.findIndex((file) => file.path === 'Projects'),
			1,
		);
		button('Apply').click();
		await store.flush();
		await Promise.resolve();
		expect(document.querySelector('.cfft-error')?.textContent).toContain(
			'choose a folder again.',
		);
		expect(
			document.querySelector('.cfft-error')?.textContent,
		).not.toContain('Retry saving');
		expect(
			document.querySelector('.cfft-error')?.textContent,
		).not.toContain('changes are kept');
		expect(store.settings.assignments).toEqual({});
		expect(store.hasUnsavedChanges).toBe(false);
		expect(storage.saveData).not.toHaveBeenCalled();
		expect(storage.data).toBeNull();
	});
	it('explains an externally canceled edit without offering persistence retry', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.openAssignment('Projects');
		requireElement<HTMLButtonElement>(
			document,
			'[aria-label="Purple"]',
		).click();
		const started = deferred<void>();
		const read = deferred<unknown>();
		storage.loadData.mockImplementationOnce(() => {
			started.resolve();
			return read.promise;
		});
		button('Apply').click();
		await started.promise;
		const external = assignFolder(defaultSettings(), 'Archive', 'blue');
		storage.data = external;
		const reload = store.reload();
		read.resolve(null);
		await reload;
		expect(document.querySelector('.cfft-error')?.textContent).toContain(
			'changed while you were editing',
		);
		expect(
			document.querySelector('.cfft-error')?.textContent,
		).not.toContain('Retry saving');
		expect(store.settings.assignments).toEqual({ Archive: 'blue' });
		expect(store.hasUnsavedChanges).toBe(false);
		expect(storage.data).toBe(external);
		expect(storage.saveData).not.toHaveBeenCalled();
	});
	it('returns focus to an enabled control in the originating pop-out when its trigger is removed', async () => {
		const { workflow } = await fixture();
		const frame = document.createElement('iframe');
		document.body.append(frame);
		const origin = frame.contentDocument!;
		Object.defineProperty(window, 'activeDocument', {
			value: origin,
			configurable: true,
		});
		const root = origin.createElement('div');
		root.className = 'cfft-controls';
		origin.body.append(root);
		const add = origin.createElement('button');
		add.textContent = 'Add color';
		const remove = origin.createElement('button');
		remove.dataset.cfftFocus = 'delete-blue';
		root.append(add, remove);
		remove.focus();
		workflow.removeColor('blue');
		remove.remove();
		button('Cancel').click();
		await Promise.resolve();
		expect(origin.activeElement).toBe(add);
	});
	it('lists empty folders by full path, excluding notes and the vault root', async () => {
		const { workflow } = await fixture();
		const chooser = new FolderChooser(workflow);
		expect(
			chooser.getSuggestions('EMPTY').map((folder) => folder.path),
		).toEqual(['Projects/Empty']);
		expect(chooser.getSuggestions('').map((folder) => folder.path)).toEqual(
			['Archive', 'Projects', 'Projects/Empty'],
		);
	});
	it('refreshes folder suggestions after metadata changes without enumerating files', async () => {
		const { workflow, app, files } = await fixture();
		const enumerateFiles = vi.fn(() => {
			throw new Error('Folder selection must not enumerate files.');
		});
		app.vault.getAllLoadedFiles = enumerateFiles;
		const chooser = new FolderChooser(workflow);
		expect(chooser.getSuggestions('new')).toEqual([]);
		files.push(new TFolder('Projects/New empty folder'));
		expect(
			chooser.getSuggestions(' NEW ').map((folder) => folder.path),
		).toEqual(['Projects/New empty folder']);
		expect(enumerateFiles).not.toHaveBeenCalled();
	});
	it('keeps swatch selection local on Cancel, then applies parent/child and clears back to inheritance', async () => {
		const { workflow, store, storage } = await fixture();
		workflow.openAssignment('Projects');
		requireElement<HTMLButtonElement>(
			document,
			'[aria-label="Purple"]',
		).click();
		expect(
			document
				.querySelector('[aria-label="Purple"]')
				?.getAttribute('aria-pressed'),
		).toBe('true');
		button('Cancel').click();
		expect(storage.saveData).not.toHaveBeenCalled();
		workflow.openAssignment('Projects');
		requireElement<HTMLButtonElement>(
			document,
			'[aria-label="Purple"]',
		).click();
		button('Apply').click();
		await store.flush();
		await workflow.assign('Projects/Empty', 'blue');
		expect(
			store.resolve({ path: 'Projects/Empty/Note.md', kind: 'file' })
				?.color.id,
		).toBe('blue');
		workflow.openAssignment('Projects/Empty');
		button('Use inherited color').click();
		await store.flush();
		expect(
			store.resolve({ path: 'Projects/Empty/Note.md', kind: 'file' })
				?.color.id,
		).toBe('purple');
		expect(store.settings.assignments).toEqual({ Projects: 'purple' });
	});
	it('explains referenced deletion, supports cancellation, and resumes inheritance when confirmed', async () => {
		const { workflow, store, storage } = await fixture(
			assignFolder(
				assignFolder(defaultSettings(), 'Projects', 'purple'),
				'Projects/Empty',
				'blue',
			),
		);
		workflow.removeColor('blue');
		expect(document.body.textContent).toContain(
			'This color is set on 1 folder.',
		);
		expect(document.body.textContent).toContain(
			'closest parent folder that still has one',
		);
		button('Cancel').click();
		expect(storage.saveData).not.toHaveBeenCalled();
		workflow.removeColor('blue');
		button('Remove color').click();
		await store.flush();
		expect(
			store.settings.palette.some((color) => color.id === 'blue'),
		).toBe(false);
		expect(
			store.resolve({ path: 'Projects/Empty/Note.md', kind: 'file' })
				?.color.id,
		).toBe('purple');
	});
	it('rejects deletion if an external edit introduces an unreviewed reference', async () => {
		const { workflow, store, storage } = await fixture(
			assignFolder(defaultSettings(), 'Projects', 'blue'),
		);
		workflow.removeColor('blue');
		storage.data = assignFolder(store.settings, 'Archive', 'blue');
		button('Remove color').click();
		await store.flush();
		expect(document.body.textContent).toContain(
			'open it again to check the list',
		);
		expect(
			document.querySelector('.cfft-error')?.textContent,
		).not.toContain('Retry saving');
		expect(store.hasUnsavedChanges).toBe(false);
		expect(store.settings.assignments).toEqual({
			Projects: 'blue',
			Archive: 'blue',
		});
		expect(storage.saveData).not.toHaveBeenCalled();
		expect(storage.data).toEqual(store.settings);
	});
	it('preserves independent appearance preferences and closes nested controls on unload', async () => {
		const { workflow, store } = await fixture();
		await store.setColoring('tabs', false);
		await store.setColoring('icons', false);
		expect(store.settings.coloring).toEqual({
			text: false,
			icons: false,
			tabs: false,
		});
		workflow.managePalette();
		button('Add color').click();
		expect(document.querySelectorAll('.cfft-modal')).toHaveLength(2);
		workflow.dispose();
		expect(document.querySelectorAll('.cfft-modal')).toHaveLength(0);
	});
});
