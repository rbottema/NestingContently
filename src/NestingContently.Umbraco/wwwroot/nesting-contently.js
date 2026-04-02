var k = (e) => {
  throw TypeError(e);
};
var _ = (e, i, t) => i.has(e) || k("Cannot " + t);
var b = (e, i, t) => (_(e, i, "read from private field"), t ? t.call(e) : i.get(e)), g = (e, i, t) => i.has(e) ? k("Cannot add the same private member more than once") : i instanceof WeakSet ? i.add(e) : i.set(e, t), d = (e, i, t, n) => (_(e, i, "write to private field"), n ? n.call(e, t) : i.set(e, t), t), y = (e, i, t) => (_(e, i, "access private method"), t);
import { html as v, css as C, property as p, state as w, customElement as T } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as E } from "@umbraco-cms/backoffice/lit-element";
import { UMB_BLOCK_ENTRY_CONTEXT as N } from "@umbraco-cms/backoffice/block";
var O = Object.defineProperty, l = (e, i, t, n) => {
  for (var s = void 0, o = e.length - 1, a; o >= 0; o--)
    (a = e[o]) && (s = a(i, t, s) || s);
  return s && O(i, t, s), s;
}, c, u, h, x, m, f;
const $ = class $ extends E {
  constructor() {
    super();
    g(this, h);
    g(this, c);
    g(this, u);
    g(this, f);
    this._isHidden = !1, this._hasToggleProperty = !1, d(this, u, !1), d(this, f, () => {
      if (!b(this, c) || !this._hasToggleProperty) return;
      const t = this._isHidden ? "0" : "1";
      b(this, u) ? b(this, c).setSettingsPropertyValue("umbracoNaviHide", t) : b(this, c).setContentPropertyValue("umbracoNaviHide", t);
    }), this.consumeContext(N, (t) => {
      d(this, c, t), y(this, h, x).call(this, t);
    });
  }
  render() {
    return v`
      <div class="nc-wrapper${this._isHidden ? " is-hidden" : ""}">
        ${this.renderInnerBlock()}
        ${this._hasToggleProperty ? v`
              <uui-button
                compact
                look="secondary"
                class="nc-toggle-btn"
                label=${this._isHidden ? "Enable block" : "Disable block"}
                title=${this._isHidden ? "Enable block" : "Disable block"}
                @click=${b(this, f)}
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
c = new WeakMap(), u = new WeakMap(), h = new WeakSet(), x = async function(t) {
  this.observe(
    t.settingsElementTypeKey,
    async (n) => {
      if (n !== null)
        if (n) {
          const s = await t.settingsValues();
          this.observe(
            s,
            async (o) => {
              o !== void 0 && ("umbracoNaviHide" in o ? (d(this, u, !0), this._hasToggleProperty = !0, this._isHidden = o.umbracoNaviHide === "1") : this._hasToggleProperty || await y(this, h, m).call(this, t));
            },
            "observeSettingsVals"
          );
        } else
          await y(this, h, m).call(this, t);
    },
    "observeSettingsKey"
  );
}, m = async function(t) {
  const n = await t.contentValues();
  this.observe(
    n,
    (s) => {
      s !== void 0 && "umbracoNaviHide" in s && (d(this, u, !1), this._hasToggleProperty = !0, this._isHidden = s.umbracoNaviHide === "1");
    },
    "observeContentVals"
  );
}, f = new WeakMap(), $.styles = C`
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
let r = $;
l([
  p({ attribute: !1 })
], r.prototype, "content");
l([
  p({ attribute: !1 })
], r.prototype, "settings");
l([
  p({ type: String })
], r.prototype, "label");
l([
  p({ type: String })
], r.prototype, "icon");
l([
  p({ type: Number, attribute: !1 })
], r.prototype, "index");
l([
  p({ type: Boolean })
], r.prototype, "unpublished");
l([
  p({ attribute: !1 })
], r.prototype, "config");
l([
  w()
], r.prototype, "_isHidden");
l([
  w()
], r.prototype, "_hasToggleProperty");
var V = Object.getOwnPropertyDescriptor, D = (e, i, t, n) => {
  for (var s = n > 1 ? void 0 : n ? V(i, t) : i, o = e.length - 1, a; o >= 0; o--)
    (a = e[o]) && (s = a(s) || s);
  return s;
};
let H = class extends r {
  renderInnerBlock() {
    return v`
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
H = D([
  T("nc-block-list-toggle")
], H);
var S = Object.getOwnPropertyDescriptor, B = (e, i, t, n) => {
  for (var s = n > 1 ? void 0 : n ? S(i, t) : i, o = e.length - 1, a; o >= 0; o--)
    (a = e[o]) && (s = a(s) || s);
  return s;
};
let P = class extends r {
  renderInnerBlock() {
    return v`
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
P = B([
  T("nc-block-grid-toggle")
], P);
//# sourceMappingURL=nesting-contently.js.map
