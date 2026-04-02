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
                this._isHidden = vals['umbracoNaviHide'] === '1';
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
          this._isHidden = vals['umbracoNaviHide'] === '1';
        }
      },
      'observeContentVals',
    );
  }

  readonly #toggle = () => {
    if (!this.#blockEntryContext || !this._hasToggleProperty) return;
    const newVal = this._isHidden ? '0' : '1';
    if (this.#useSettings) {
      this.#blockEntryContext.setSettingsPropertyValue('umbracoNaviHide', newVal);
    } else {
      this.#blockEntryContext.setContentPropertyValue('umbracoNaviHide', newVal);
    }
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
      top: 4px;
      right: 4px;
      z-index: 1;
    }
  `;
}
