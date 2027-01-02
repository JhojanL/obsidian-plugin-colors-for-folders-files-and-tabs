import { Notice } from 'obsidian';
import { t } from '../i18n';
import type { SettingsStore } from './store';

/** Reload store and explain actual read-only failures without replacing the original saved data. */
export async function reloadSettings(store: SettingsStore): Promise<void> {
	await store.reload();
	if (!store.writable) {
		new Notice(
			store.status === 'future'
				? t().newerSettings
				: t().unreadableSettings,
		);
	}
}

/** Tell the user that settings changed elsewhere replaced an unsaved edit; 10 seconds give time to read it. */
export function reportReplacedEdit(): void {
	new Notice(t().editReplaced, 10_000);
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
