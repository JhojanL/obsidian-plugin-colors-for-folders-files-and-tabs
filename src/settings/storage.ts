import type { DataAdapter, PluginManifest } from 'obsidian';
import { t } from '../i18n';
import type { ColorSettings } from '../model/types';
import type { SettingsStorage } from './store';

/** Host capabilities limited to this plugin's settings and file metadata. */
interface PluginSettingsHost extends SettingsStorage {
	readonly manifest: Pick<PluginManifest, 'dir'>;
	readonly app: {
		readonly vault: {
			readonly adapter: Pick<DataAdapter, 'stat' | 'read'>;
		};
	};
}

/** Guard plugin's empty reads and unconfirmed writes using only its own data.json; retain native save/reload bookkeeping. */
export function createSettingsStorage(
	plugin: PluginSettingsHost,
): SettingsStorage {
	/** Locate this plugin's data.json; an unknown folder must not turn into another vault path. */
	const settingsPath = (): string => {
		const directory = plugin.manifest.dir;
		if (!directory) throw new Error(t().storageUnavailable);
		return `${directory}/data.json`;
	};
	/** Check path for settings; the adapter read leaves Obsidian's external-change marker untouched, unlike loadData. */
	const isOnDisk = async (
		path: string,
		settings: ColorSettings,
	): Promise<boolean> => {
		try {
			const bytes = await plugin.app.vault.adapter.read(path);
			return (
				JSON.stringify(JSON.parse(bytes)) === JSON.stringify(settings)
			);
		} catch {
			// A missing, partial or unreadable file cannot confirm the save.
			return false;
		}
	};
	return {
		loadData: async () => {
			const data: unknown = await plugin.loadData();
			if (data === null || data === undefined) {
				// Obsidian also returns null for malformed JSON and swallowed read errors.
				const entry =
					await plugin.app.vault.adapter.stat(settingsPath());
				if (entry !== null)
					throw new Error(
						'Existing color settings could not be loaded.',
					);
			}
			return data;
		},
		saveData: async (settings) => {
			const path = settingsPath();
			await plugin.saveData(settings);
			// Obsidian resolves saveData even when its disk write failed.
			if (!(await isOnDisk(path, settings)))
				throw new Error(t().fileNotSaved);
		},
	};
}
