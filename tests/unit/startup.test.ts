import type { App, PluginManifest } from 'obsidian';
import { afterEach, expect, it, vi } from 'vitest';
import { setLanguage } from '../../src/i18n';
import ColorsPlugin from '../../src/main';
import { host } from '../fixtures/obsidian';

// Explorer and tab integration has its own tests; startup needs only commands and settings here.
vi.mock('../../src/adapters/register', () => ({
	registerHostIntegration: () => {},
}));

afterEach(() => {
	host.language = 'en';
	setLanguage('en');
});

it.each([
	['es', 'Administrar paleta'],
	['en', 'Manage palette'],
	['de', 'Manage palette'],
])(
	'names commands in the language Obsidian reports (%s)',
	async (code, name) => {
		host.language = code;
		const app = {
			workspace: { on: () => () => {} },
			vault: { on: () => () => {}, adapter: { stat: async () => null } },
		} as unknown as App;
		const plugin = new ColorsPlugin(app, {
			id: 'colors-for-folders-files-and-tabs',
			dir: '.test-config/plugins/colors-for-folders-files-and-tabs',
		} as PluginManifest);
		const addCommand = vi.spyOn(plugin, 'addCommand');
		await plugin.onload();
		expect(
			addCommand.mock.calls.map(([command]) => command.name),
		).toContain(name);
	},
);
