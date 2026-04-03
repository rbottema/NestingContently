import { customElement, html } from '@umbraco-cms/backoffice/external/lit';
import { NcBlockToggleBase } from './nc-block-toggle.base.js';
import type { TemplateResult } from '@umbraco-cms/backoffice/external/lit';

/**
 * Custom view for Block Grid editor blocks.
 *
 * Wraps `umb-block-grid-block` (the default block grid appearance, including
 * the nested areas container) and overlays a power-button toggle when the
 * block's element type has an `umbracoNaviHide` property on its settings or
 * content model.
 */
@customElement('nc-block-grid-toggle')
export class NcBlockGridToggleElement extends NcBlockToggleBase {
  override renderInnerBlock(): TemplateResult {
    return html`
      <umb-block-grid-block
        .label=${this.label ?? ''}
        .icon=${this.icon}
        .index=${this.index}
        .unpublished=${this.unpublished}
        .content=${this.content}
        .settings=${this.settings}
        .config=${this.config}
      ></umb-block-grid-block>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'nc-block-grid-toggle': NcBlockGridToggleElement;
  }
}
