import { customElement, html } from '@umbraco-cms/backoffice/external/lit';
import { NcBlockToggleBase } from './nc-block-toggle.base.js';
import type { TemplateResult } from '@umbraco-cms/backoffice/external/lit';

/**
 * Custom view for Block List editor blocks.
 *
 * Wraps `umb-ref-list-block` (the default block list appearance) and overlays
 * a power-button toggle when the block's element type has an `umbracoNaviHide`
 * property on its settings or content model.
 */
@customElement('nc-block-list-toggle')
export class NcBlockListToggleElement extends NcBlockToggleBase {
  override renderInnerBlock(): TemplateResult {
    return html`
      <umb-ref-list-block
        .label=${this.label ?? ''}
        .icon=${this.icon}
        .index=${this.index}
        .unpublished=${this.unpublished}
        .content=${this.content}
        .settings=${this.settings}
        .config=${this.config}
      ></umb-ref-list-block>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'nc-block-list-toggle': NcBlockListToggleElement;
  }
}
