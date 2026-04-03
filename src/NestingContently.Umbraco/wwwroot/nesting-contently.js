var k = (s) => {
  throw TypeError(s);
};
var _ = (s, n, e) => n.has(s) || k("Cannot " + e);
var c = (s, n, e) => (_(s, n, "read from private field"), e ? e.call(s) : n.get(s)), y = (s, n, e) => n.has(s) ? k("Cannot add the same private member more than once") : n instanceof WeakSet ? n.add(s) : n.set(s, e), g = (s, n, e, t) => (_(s, n, "write to private field"), t ? t.call(s, e) : n.set(s, e), e), h = (s, n, e) => (_(s, n, "access private method"), e);
import { html as m, css as x, property as b, state as C, customElement as O } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as E } from "@umbraco-cms/backoffice/lit-element";
import { UMB_BLOCK_ENTRY_CONTEXT as D } from "@umbraco-cms/backoffice/block";
var B = Object.defineProperty, d = (s, n, e, t) => {
  for (var i = void 0, o = s.length - 1, l; o >= 0; o--)
    (l = s[o]) && (i = l(n, e, i) || i);
  return i && B(n, e, i), i;
}, u, p, r, T, H, N, $, S, v;
const P = class P extends E {
  constructor() {
    super();
    y(this, r);
    y(this, u);
    y(this, p);
    y(this, v);
    this._isHidden = !1, this._hasToggleProperty = !1, g(this, p, !1), g(this, v, (e) => {
      if (e.stopPropagation(), !c(this, u) || !this._hasToggleProperty) return;
      const t = !this._isHidden, i = t ? "1" : "0";
      h(this, r, S).call(this, i), this._isHidden = t;
    }), this.consumeContext(D, (e) => {
      g(this, u, e), h(this, r, T).call(this, e);
    });
  }
  render() {
    return m`
      <div class="nc-wrapper${this._isHidden ? " is-hidden" : ""}">
        ${this.renderInnerBlock()}
        ${this._hasToggleProperty ? m`
              <uui-button
                compact
                look="secondary"
                class="nc-toggle-btn"
                label=${this._isHidden ? "Enable block" : "Disable block"}
                title=${this._isHidden ? "Enable block" : "Disable block"}
                @click=${c(this, v)}
              >
                <uui-icon
                  name="icon-power"
                  style="color: ${this._isHidden ? "var(--uui-color-danger)" : "var(--uui-color-text)"}"
                ></uui-icon>
              </uui-button>
            ` : ""}
      </div>
    `;
  }
};
u = new WeakMap(), p = new WeakMap(), r = new WeakSet(), T = async function(e) {
  this.observe(
    e.settingsElementTypeKey,
    async (t) => {
      if (t !== null)
        if (t) {
          const i = await e.settingsValues();
          this.observe(
            i,
            async (o) => {
              if (o !== void 0)
                if ("umbracoNaviHide" in o) {
                  g(this, p, !0), this._hasToggleProperty = !0;
                  const l = await e.settingsPropertyValueByAlias("umbracoNaviHide");
                  this.observe(
                    l,
                    (f) => h(this, r, $).call(this, f),
                    "observeSettingsHideValue"
                  );
                } else this._hasToggleProperty || await h(this, r, H).call(this, e);
            },
            "observeSettingsVals"
          );
        } else
          await h(this, r, H).call(this, e);
    },
    "observeSettingsKey"
  );
}, H = async function(e) {
  const t = await e.contentValues();
  this.observe(
    t,
    (i) => {
      i !== void 0 && "umbracoNaviHide" in i && (g(this, p, !1), this._hasToggleProperty = !0, h(this, r, N).call(this, e));
    },
    "observeContentVals"
  );
}, N = async function(e) {
  const t = await e.contentPropertyValueByAlias("umbracoNaviHide");
  this.observe(
    t,
    (i) => h(this, r, $).call(this, i),
    "observeContentHideValue"
  );
}, $ = function(e) {
  if (typeof e == "boolean") {
    this._isHidden = e;
    return;
  }
  if (typeof e == "number") {
    this._isHidden = e === 1;
    return;
  }
  if (typeof e == "string") {
    const t = e.trim().toLowerCase();
    this._isHidden = t === "1" || t === "true";
    return;
  }
  this._isHidden = !1;
}, S = function(e) {
  if (!c(this, u))
    return;
  const t = c(this, u)._manager, i = c(this, p) ? c(this, u).getSettings() : c(this, u).getContent();
  if (!i)
    return;
  const o = i.values.map((f) => f.alias !== "umbracoNaviHide" ? f : {
    ...f,
    value: e
  }), l = {
    ...i,
    values: o
  };
  c(this, p) ? t != null && t.setOneSettings ? t.setOneSettings(l) : c(this, u).setSettingsPropertyValue("umbracoNaviHide", e) : t != null && t.setOneContent ? t.setOneContent(l) : c(this, u).setContentPropertyValue("umbracoNaviHide", e);
}, v = new WeakMap(), P.styles = x`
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
let a = P;
d([
  b({ attribute: !1 })
], a.prototype, "content");
d([
  b({ attribute: !1 })
], a.prototype, "settings");
d([
  b({ type: String })
], a.prototype, "label");
d([
  b({ type: String })
], a.prototype, "icon");
d([
  b({ type: Number, attribute: !1 })
], a.prototype, "index");
d([
  b({ type: Boolean })
], a.prototype, "unpublished");
d([
  b({ attribute: !1 })
], a.prototype, "config");
d([
  C()
], a.prototype, "_isHidden");
d([
  C()
], a.prototype, "_hasToggleProperty");
var L = Object.getOwnPropertyDescriptor, j = (s, n, e, t) => {
  for (var i = t > 1 ? void 0 : t ? L(n, e) : n, o = s.length - 1, l; o >= 0; o--)
    (l = s[o]) && (i = l(i) || i);
  return i;
};
let V = class extends a {
  renderInnerBlock() {
    return m`
      <umb-ref-list-block
        .label=${this.label ?? ""}
        .icon=${this.icon}
        .index=${this.index}
        .unpublished=${this.unpublished}
        .content=${this.content}
        .settings=${this.settings}
        .config=${this.config}
      ></umb-ref-list-block>
    `;
  }
};
V = j([
  O("nc-block-list-toggle")
], V);
var I = Object.getOwnPropertyDescriptor, M = (s, n, e, t) => {
  for (var i = t > 1 ? void 0 : t ? I(n, e) : n, o = s.length - 1, l; o >= 0; o--)
    (l = s[o]) && (i = l(i) || i);
  return i;
};
let w = class extends a {
  renderInnerBlock() {
    return m`
      <umb-block-grid-block
        .label=${this.label ?? ""}
        .icon=${this.icon}
        .index=${this.index}
        .unpublished=${this.unpublished}
        .content=${this.content}
        .settings=${this.settings}
        .config=${this.config}
      ></umb-block-grid-block>
    `;
  }
};
w = M([
  O("nc-block-grid-toggle")
], w);
//# sourceMappingURL=nesting-contently.js.map
