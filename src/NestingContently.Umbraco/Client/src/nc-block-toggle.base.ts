import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { css, html, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UMB_BLOCK_ENTRY_CONTEXT } from '@umbraco-cms/backoffice/block';
import type { UmbBlockDataType } from '@umbraco-cms/backoffice/block';
import type {
  UmbBlockEditorCustomViewConfiguration,
  UmbBlockEditorCustomViewElement,
} from '@umbraco-cms/backoffice/block-custom-view';
import type { TemplateResult } from '@umbraco-cms/backoffice/external/lit';

/**
 * Abstract base for NestingContently block toggle web components.
 *
 * Observes UMB_BLOCK_ENTRY_CONTEXT to detect whether the block's settings or
 * content element type has an `umbracoNaviHide` property. When found, renders
 * a power-button toggle overlay that sets the property value.
 *
 * The inner block representation is provided by subclasses via renderInnerBlock().
 */
export abstract class NcBlockToggleBase
  extends UmbLitElement
  implements UmbBlockEditorCustomViewElement
{
  @property({ attribute: false }) content?: UmbBlockDataType;
  @property({ attribute: false }) settings?: UmbBlockDataType;
  @property({ type: String }) label?: string;
  @property({ type: String }) icon?: string;
  @property({ type: Number, attribute: false }) index?: number;
  @property({ type: Boolean }) unpublished?: boolean;
  @property({ attribute: false }) config?: UmbBlockEditorCustomViewConfiguration;

  @state() protected _isHidden = false;
  @state() protected _hasToggleProperty = false;

  #blockEntryContext?: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE;
  #useSettings = false;

  constructor() {
    super();
    this.consumeContext(UMB_BLOCK_ENTRY_CONTEXT, (ctx) => {
      this.#blockEntryContext = ctx;
      this.#setupToggle(ctx);
    });
  }

  async #setupToggle(ctx: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE) {
    this.observe(
      ctx.settingsElementTypeKey,
      async (settingsElementTypeKey) => {
        if (settingsElementTypeKey === null) return; // blockType not loaded yet

        if (settingsElementTypeKey) {
          // Block has a settings element type — check if umbracoNaviHide is defined there
          const settingsVals = await ctx.settingsValues();
          this.observe(
            settingsVals,
            async (vals) => {
              if (vals === undefined) return;
              if ('umbracoNaviHide' in vals) {
                this.#useSettings = true;
                this._hasToggleProperty = true;
                const hiddenValue = await ctx.settingsPropertyValueByAlias('umbracoNaviHide');
                this.observe(
                  hiddenValue,
                  (value) => this.#setHiddenFromValue(value),
                  'observeSettingsHideValue',
                );
              } else if (!this._hasToggleProperty) {
                // umbracoNaviHide not on settings — fall back to checking content
                await this.#observeContent(ctx);
              }
            },
            'observeSettingsVals',
          );
        } else {
          // No settings element type — check content directly
          await this.#observeContent(ctx);
        }
      },
      'observeSettingsKey',
    );
  }

  async #observeContent(ctx: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE) {
    const contentVals = await ctx.contentValues();
    this.observe(
      contentVals,
      (vals) => {
        if (vals === undefined) return;
        if ('umbracoNaviHide' in vals) {
          this.#useSettings = false;
          this._hasToggleProperty = true;
          this.#observeContentHiddenValue(ctx);
        }
      },
      'observeContentVals',
    );
  }

  async #observeContentHiddenValue(ctx: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE) {
    const hiddenValue = await ctx.contentPropertyValueByAlias('umbracoNaviHide');
    this.observe(
      hiddenValue,
      (value) => this.#setHiddenFromValue(value),
      'observeContentHideValue',
    );
  }

  #setHiddenFromValue(value: unknown) {
    if (typeof value === 'boolean') {
      this._isHidden = value;
      return;
    }

    if (typeof value === 'number') {
      this._isHidden = value === 1;
      return;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      this._isHidden = normalized === '1' || normalized === 'true';
      return;
    }

    this._isHidden = false;
  }

  #persistHideValue(newVal: string) {
    if (!this.#blockEntryContext) {
      return;
    }

    const manager = (this.#blockEntryContext as unknown as {
      _manager?: {
        setOneContent?: (content: {
          key: string;
          contentTypeKey: string;
          values: Array<{ alias: string; value: unknown; culture: string | null; segment: string | null }>;
        }) => void;
        setOneSettings?: (settings: {
          key: string;
          contentTypeKey: string;
          values: Array<{ alias: string; value: unknown; culture: string | null; segment: string | null }>;
        }) => void;
      };
    })._manager;

    const currentModel = this.#useSettings
      ? this.#blockEntryContext.getSettings()
      : this.#blockEntryContext.getContent();

    if (!currentModel) {
      return;
    }

    const updatedValues = currentModel.values.map((entry) => {
      if (entry.alias !== 'umbracoNaviHide') {
        return entry;
      }

      return {
        ...entry,
        value: newVal,
      };
    });

    const updatedModel = {
      ...currentModel,
      values: updatedValues,
    };

    if (this.#useSettings) {
      if (manager?.setOneSettings) {
        manager.setOneSettings(updatedModel);
      } else {
        this.#blockEntryContext.setSettingsPropertyValue('umbracoNaviHide', newVal);
      }
    } else {
      if (manager?.setOneContent) {
        manager.setOneContent(updatedModel);
      } else {
        this.#blockEntryContext.setContentPropertyValue('umbracoNaviHide', newVal);
      }
    }
  }

  readonly #toggle = (event: Event) => {
    event.stopPropagation();

    if (!this.#blockEntryContext || !this._hasToggleProperty) return;
    const nextHidden = !this._isHidden;
    const newVal = nextHidden ? '1' : '0';

    this.#persistHideValue(newVal);

    // Apply visual feedback immediately; observer syncs with stored value afterwards.
    this._isHidden = nextHidden;
  };

  /** Subclasses render the default block representation (list or grid). */
  abstract renderInnerBlock(): TemplateResult;

  override render() {
    return html`
      <div class="nc-wrapper${this._isHidden ? ' is-hidden' : ''}">
        ${this.renderInnerBlock()}
        ${this._hasToggleProperty
          ? html`
              <uui-button
                compact
                look="secondary"
                class="nc-toggle-btn"
                label=${this._isHidden ? 'Enable block' : 'Disable block'}
                title=${this._isHidden ? 'Enable block' : 'Disable block'}
                @click=${this.#toggle}
              >
                <uui-icon
                  name="icon-power"
                  style="color: ${this._isHidden
                    ? 'var(--uui-color-danger)'
                    : 'var(--uui-color-text)'}"
                ></uui-icon>
              </uui-button>
            `
          : ''}
      </div>
    `;
  }

  static override styles = css`
    .nc-wrapper {
      position: relative;
      display: block;
    }
    .nc-wrapper.is-hidden {
      opacity: 0.5;
    }
    .nc-toggle-btn {
      position: absolute;
      bottom: 4px;
      left: 4px;
      z-index: 2;
      pointer-events: auto;

      /* TODO: revisit final placement once we can safely coordinate with the Umbraco action bar layout. */
    }
  `;
}
