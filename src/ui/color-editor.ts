import {
	Setting,
	type ButtonComponent,
	type ColorComponent,
	type TextComponent,
} from 'obsidian';
import { readMode } from '../adapters/appearance';
import { suggestColors, type ColorSuggestion } from '../color/suggest';
import type { AppearanceMode } from '../color/variants';
import { t } from '../i18n';
import { shownColorName } from '../model/palette-names';
import {
	nextColorName,
	uniqueColorName,
	type SeedHexResolver,
} from '../model/palette-validation';
import {
	THEME_COLOR_TOKENS,
	type ColorSeed,
	type PaletteColor,
} from '../model/types';
import type { ColorWorkflow } from '../settings/workflow';
import { readColorDraft } from './color-draft';
import { ActionFeedback } from './feedback';
import { ColorModal } from './modal';
import { ColorPreview } from './preview';

/** Create a unique palette ID; crypto.randomUUID is missing outside secure contexts and in older mobile web views. */
function newColorId(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	return `custom-${[...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

/** Keep custom color inputs local until Apply; picker and hex edits share one validation path. */
export class ColorEditor extends ColorModal {
	private readonly id: string;
	/** Name of the edited color as first shown; empty for a new color. */
	private readonly shownName: string;
	private name = '';
	private hex = '#8b6cef';
	private seedChanged = false;
	private suggestedName: string | null = null;
	private draft: PaletteColor | null = null;

	/** workflow persists validated drafts; original supplies a stable ID and optional theme seed for editing. */
	constructor(
		workflow: ColorWorkflow,
		private readonly original?: PaletteColor,
	) {
		super(workflow);
		this.id = original?.id ?? newColorId();
		this.shownName = original
			? shownColorName(original, workflow.store.settings.palette)
			: '';
		this.name = this.shownName;
	}

	/** Choose the name to save; an unedited field keeps the stored name instead of its translation. */
	private savedName(): string {
		return this.original && this.name.trim() === this.shownName
			? this.original.name
			: this.name;
	}

	/** Step past the current draft so repeated requests cycle through the ranking for mode. */
	private nextSuggestion(
		resolveSeedHex: SeedHexResolver,
		mode: AppearanceMode | null,
	): ColorSuggestion | undefined {
		const suggestions = suggestColors(
			this.workflow.store.settings.palette.map((color) => color.seed),
			resolveSeedHex,
			mode,
		);
		const current = suggestions.findIndex(
			({ hex }) => hex === this.hex.trim().toLowerCase(),
		);
		return suggestions[(current + 1) % suggestions.length];
	}

	onOpen(): void {
		super.onOpen();
		this.setTitle(this.original ? t().editColor : t().addColor);
		let nameInput: TextComponent;
		let hexInput: TextComponent;
		let picker: ColorComponent;
		let apply: ButtonComponent;
		let suggestionStatus: HTMLElement | undefined;
		let validate = (_showErrors = false): void => {};
		/** Route picker or hex value through the same validator and synchronize valid picker values. */
		const setHex = (value: string): void => {
			this.seedChanged = true;
			this.hex = value;
			suggestionStatus?.setText('');
			hexInput.setValue(value);
			const result = readColorDraft(this.id, this.name, value);
			if (!result.hexError) picker.setValue(value.trim());
			validate();
		};
		const nameError = this.contentEl.createDiv({
			cls: 'cfft-error',
			attr: { id: `${this.id}-name-error`, role: 'status' },
		});
		const nameSetting = new Setting(this.contentEl)
			.setName(t().colorName)
			.addText((input) => {
				nameInput = input;
				input.setValue(this.name).onChange((value) => {
					this.name = value;
					validate();
				});
				input.inputEl.setAttribute('aria-label', t().colorName);
				input.inputEl.setAttribute('aria-describedby', nameError.id);
			});
		nameSetting.settingEl.after(nameError);
		const pickerSetting = new Setting(this.contentEl)
			.setName(t().colorPicker)
			.addColorPicker((input) => {
				picker = input;
			});
		const pickerInput =
			pickerSetting.controlEl.querySelector<HTMLInputElement>('input');
		pickerInput?.setAttribute('aria-label', t().colorPicker);
		const hexError = this.contentEl.createDiv({
			cls: 'cfft-error',
			attr: { id: `${this.id}-hex-error`, role: 'status' },
		});
		const hexSetting = new Setting(this.contentEl)
			.setName(t().hexColor)
			.setDesc(t().hexHelp)
			.addText((input) => {
				hexInput = input;
				input.setValue(this.hex).onChange((value) => setHex(value));
				input.inputEl.setAttribute('aria-label', t().hexColor);
				input.inputEl.setAttribute('aria-describedby', hexError.id);
				input.inputEl.spellcheck = false;
			});
		hexSetting.settingEl.after(hexError);
		pickerInput?.setAttribute('aria-describedby', hexError.id);
		if (this.original?.seed.startsWith('--'))
			this.contentEl.createEl('p', {
				cls: 'setting-item-description',
				text: t().followsTheme,
			});
		const sample = this.contentEl.createDiv({ cls: 'cfft-color-preview' });
		sample.createSpan({
			cls: 'cfft-swatch',
			attr: { 'aria-hidden': 'true' },
		});
		const label = sample.createSpan({ text: t().folderPreview });
		// Focus stays on the button, so screen readers need the filled-in values announced.
		if (!this.original)
			suggestionStatus = this.contentEl.createDiv({
				cls: 'cfft-suggestion-status cfft-visually-hidden',
				attr: { role: 'status', 'aria-atomic': 'true' },
			});
		this.contentEl.createEl('p', {
			cls: 'setting-item-description',
			text: t().previewHelp,
		});
		const preview = this.lifetime.addChild(
			new ColorPreview(this.app, () =>
				this.draft
					? [
							{
								element: sample,
								color: this.draft,
								showText:
									this.workflow.store.settings.coloring.text,
							},
						]
					: [],
			),
		);
		if (this.original)
			this.hex = preview.seedHex(this.original.seed, sample) ?? '#808080';
		const resolveSeedHex = (seed: ColorSeed): string | null =>
			preview.seedHex(seed, sample);
		hexInput!.setValue(this.hex);
		picker!.setValue(this.hex);
		// Native setValue invokes onChange; initialize before tracking user edits.
		picker!.onChange((value) => setHex(value));
		const feedback = this.lifetime.addChild(
			new ActionFeedback(this.contentEl, this.workflow.store, () =>
				validate(),
			),
		);
		/** Fill in the next suggestion, replacing only a blank or previously suggested name. */
		const applySuggestion = (): void => {
			const suggestion = this.nextSuggestion(
				resolveSeedHex,
				readMode(sample.ownerDocument),
			);
			if (!suggestion) {
				hexError.setText(t().noSuggestion);
				return;
			}
			const suggestedName =
				suggestion.name && t().suggestedNames[suggestion.name];
			let announcedName = suggestedName ?? null;
			if (!this.name.trim() || this.name === this.suggestedName) {
				const palette = this.workflow.store.settings.palette;
				this.suggestedName = suggestedName
					? uniqueColorName(palette, suggestedName)
					: nextColorName(palette);
				this.name = this.suggestedName;
				announcedName = this.suggestedName;
				nameInput!.setValue(this.name);
			}
			setHex(suggestion.hex);
			suggestionStatus?.setText(
				t().suggestedColor(announcedName, suggestion.hex),
			);
		};
		const actions = new Setting(this.contentEl);
		if (!this.original)
			actions.addButton((button) => {
				button.buttonEl.addClass('cfft-suggest-color');
				button.setButtonText(t().suggestColor).onClick(() => {
					applySuggestion();
					button.buttonEl.focus();
				});
			});
		actions
			.addButton((button) =>
				button.setButtonText(t().cancel).onClick(() => this.close()),
			)
			.addButton((button) => {
				apply = button
					.setButtonText(t().apply)
					.setCta()
					.onClick(async () => {
						validate(true);
						if (this.draft) {
							const color = this.draft;
							// Queued saves must not retain the editor's appearance observers.
							const themeHexes = new Map<
								ColorSeed,
								string | null
							>(
								THEME_COLOR_TOKENS.map((seed) => [
									seed,
									resolveSeedHex(seed),
								]),
							);
							await feedback.run(
								() =>
									this.workflow.store.putColor(
										color,
										(seed) =>
											seed.startsWith('#')
												? seed
												: (themeHexes.get(seed) ??
													null),
									),
								() => this.close(),
							);
						} else if (
							nameInput!.inputEl.getAttribute('aria-invalid') ===
							'true'
						)
							nameInput!.inputEl.focus();
						else hexInput!.inputEl.focus();
					});
			});
		actions.settingEl.addClass('cfft-dialog-actions');

		/** Validate edits while open; showErrors also exposes the initially empty name error on submission. */
		validate = (showErrors = false): void => {
			if (!this.opened) return;
			const result = readColorDraft(this.id, this.savedName(), this.hex, {
				palette: this.workflow.store.settings.palette,
				resolveSeedHex,
				retainedSeed: !this.seedChanged
					? this.original?.seed
					: undefined,
			});
			this.draft = result.color;
			nameError.setText(
				showErrors || this.name !== '' ? result.nameError : '',
			);
			hexError.setText(result.hexError);
			nameInput!.inputEl.setAttribute(
				'aria-invalid',
				String(!!result.nameError),
			);
			hexInput!.inputEl.setAttribute(
				'aria-invalid',
				String(!!result.hexError),
			);
			pickerInput?.setAttribute(
				'aria-invalid',
				String(!!result.hexError),
			);
			apply?.setDisabled(
				!this.draft ||
					feedback.running ||
					!this.workflow.store.writable,
			);
			label.setText(this.name.trim() || t().folderPreview);
			sample.hidden = !this.draft;
			preview.render();
		};
		this.lifetime.register(this.workflow.store.subscribe(() => validate()));
		this.lifetime.registerEvent(
			this.app.workspace.on('css-change', () => validate()),
		);
		validate();
		nameInput!.inputEl.focus();
	}
}
