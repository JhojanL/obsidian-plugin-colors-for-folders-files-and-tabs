import { Notice } from 'obsidian';
import { t } from '../i18n';
import type { SettingsStore } from './store';

/** Reload store and explain read-only failures or a replaced unsaved edit, without changing the saved data. */
export async function reloadSettings(store: SettingsStore): Promise<void> {
	const pendingReplaced = await store.reload();
	if (!store.writable) {
		new Notice(
			store.status === 'future'
				? t().newerSettings
				: t().unreadableSettings,
		);
	} else if (pendingReplaced) new Notice(t().pendingReplaced);
}

/** Describe error from an edit or write; store determines whether a snapshot is actually available to retry. */
export function settingsErrorMessage(
	error: unknown,
	store: SettingsStore,
): string {
	const message = [t().updateFailed];
	if (error instanceof Error) message.push(error.message);
	if (store.hasUnsavedChanges) message.push(t().unsavedKept);
	return message.join(' ');
}

/** Report error using store's current persistence state; rejected drafts are not claimed as retained settings. */
export function reportSettingsError(
	error: unknown,
	store: SettingsStore,
): void {
	new Notice(settingsErrorMessage(error, store));
}
