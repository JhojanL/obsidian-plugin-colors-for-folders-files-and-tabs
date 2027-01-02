import { en, type Messages } from './en';
import { es } from './es';

const LANGUAGES: ReadonlyMap<string, Messages> = new Map([
	['en', en],
	['es', es],
]);

let current: Messages = en;

/** Select interface text for Obsidian's language code; regional codes use their base language and others use English. */
export function setLanguage(code: string): void {
	const [base = ''] = code.toLowerCase().split(/[-_]/);
	current = LANGUAGES.get(base) ?? en;
}

/** Read the selected interface text when showing it; module-level copies would miss setLanguage. */
export function t(): Messages {
	return current;
}
