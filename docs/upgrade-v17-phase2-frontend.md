# Phase 2 — Frontend Rewrite (Vite + Lit + TypeScript)

← [Phase 1](./upgrade-v17-phase1-dotnet.md) | [Phase 3 →](./upgrade-v17-phase3-build-testsite.md)

---

## 2.1 — Remove the old frontend

Delete the entire `src/NestingContently.Umbraco/Backoffice/` folder. This removes:
- Gulp + Browserify build tooling
- AngularJS TypeScript source files (`app.ts`, `button.component.ts`)
- Babel configuration
- All npm dependencies

Also remove from `src/NestingContently.Umbraco/NestingContently.Umbraco.csproj`:

```xml
<!-- Remove these two entries: -->
<Import Project="build\Microsoft.AspNetCore.ClientAssets.targets" />

<Target Name="ClientAssetsBuildOutputPath" AfterTargets="ClientAssetsBuild">
  <WriteLinesToFile ... />
</Target>
```

The `build/` folder and `Microsoft.AspNetCore.ClientAssets.targets` file will be replaced in Phase 3 with a Vite-based equivalent.

---

## 2.2 — Set up Vite project

Create a new folder: `src/NestingContently.Umbraco/Client/`

Scaffold the Vite + Lit + TypeScript project:

```bash
cd src/NestingContently.Umbraco/Client
npm create vite@latest . -- --template lit-ts
npm install
```

Install the Umbraco backoffice package:

```bash
npm install -D @umbraco-cms/backoffice@17 --legacy-peer-deps
```

> `--legacy-peer-deps` avoids installing the full Umbraco backoffice (Monaco Editor etc.) as a peer dependency while still getting TypeScript definitions.

### `vite.config.ts`

Replace the generated `vite.config.ts` with:

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/nesting-contently.ts',
      formats: ['es'],
    },
    outDir: '../../../App_Plugins/NestingContently/backoffice',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      // Do not bundle @umbraco-cms packages — they are provided by the backoffice at runtime
      external: [/^@umbraco/],
    },
  },
  base: '/App_Plugins/NestingContently/backoffice/',
});
```

### `tsconfig.json`

Add Umbraco extension types to `compilerOptions`:

```json
{
  "compilerOptions": {
    "target": "ES2021",
    "useDefineForClassFields": false,
    "lib": ["ES2021", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "strict": true,
    "types": ["@umbraco-cms/backoffice/extension-types"]
  },
  "include": ["src"]
}
```

### `package.json` scripts

Ensure these scripts are present:

```json
"scripts": {
  "build": "vite build",
  "watch": "vite build --watch"
}
```

---

## 2.3 — Create `umbraco-package.json`

Create `src/NestingContently.Umbraco/Client/public/umbraco-package.json`.

Files placed in `public/` are copied verbatim to `outDir` by Vite, so this ends up at `App_Plugins/NestingContently/backoffice/umbraco-package.json` — one level inside `App_Plugins/NestingContently/`, which Umbraco scans two levels deep.

```json
{
  "$schema": "../../../../umbraco-package-schema.json",
  "id": "NestingContently.Umbraco",
  "name": "Nesting Contently",
  "allowTelemetry": true,
  "extensions": [
    {
      "type": "blockEditorCustomView",
      "alias": "NestingContently.BlockEditorCustomView.List",
      "name": "Nesting Contently Block List View",
      "element": "/App_Plugins/NestingContently/backoffice/nesting-contently.js",
      "forBlockEditor": "block-list",
      "weight": -100
    },
    {
      "type": "blockEditorCustomView",
      "alias": "NestingContently.BlockEditorCustomView.Grid",
      "name": "Nesting Contently Block Grid View",
      "element": "/App_Plugins/NestingContently/backoffice/nesting-contently.js",
      "forBlockEditor": "block-grid",
      "weight": -100
    }
  ]
}
```

**Why `weight: -100`?**  
`blockEditorCustomView` is a single-slot extension — only the highest-weight matching extension renders per block. Using `-100` means NestingContently acts as a *fallback* for all blocks. If a developer or package registers a custom view for a specific element type at the default weight (0) or higher, their view wins and the toggle button will not appear for those blocks. This is an inherent constraint of the architecture; see the [Overview](./upgrade-v17-overview.md#known-limitation) for details.

**Why no `forContentTypeAlias`?**  
Omitting `forContentTypeAlias` matches the extension to *all* element type aliases. Combined with the low weight, this makes NestingContently apply universally to any block that doesn't have a higher-priority custom view.

---

## 2.4 — Implement Web Components

### Entry point

Create `src/NestingContently.Umbraco/Client/src/nesting-contently.ts`:

```typescript
import './nc-block-list-toggle.element.js';
import './nc-block-grid-toggle.element.js';
```

### Block List toggle component

Create `src/NestingContently.Umbraco/Client/src/nc-block-list-toggle.element.ts`:

```typescript
import {
  css, customElement, html, LitElement, property, state,
} from '@umbraco-cms/backoffice/external/lit';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';
import { UMB_BLOCK_ENTRY_CONTEXT } from '@umbraco-cms/backoffice/block';
import type { UmbBlockDataType } from '@umbraco-cms/backoffice/block';
import type {
  UmbBlockEditorCustomViewElement,
  UmbBlockEditorCustomViewConfiguration,
} from '@umbraco-cms/backoffice/block-custom-view';
import '@umbraco-cms/backoffice/block-list'; // registers umb-ref-list-block

@customElement('nc-block-list-toggle')
export class NcBlockListToggleElement
  extends UmbElementMixin(LitElement)
  implements UmbBlockEditorCustomViewElement {

  // Properties supplied by the blockEditorCustomView slot
  @property({ attribute: false }) content?: UmbBlockDataType;
  @property({ attribute: false }) settings?: UmbBlockDataType;
  @property({ type: String }) label?: string;
  @property({ type: String }) icon?: string;
  @property({ type: Number, attribute: false }) index?: number;
  @property({ type: Boolean }) unpublished?: boolean;
  @property({ attribute: false }) config?: UmbBlockEditorCustomViewConfiguration;

  #blockEntryContext?: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE;

  @state() private _isHidden = false;
  @state() private _hasToggleProperty = false;

  constructor() {
    super();
    this.consumeContext(UMB_BLOCK_ENTRY_CONTEXT, async (ctx) => {
      this.#blockEntryContext = ctx;

      // Observe umbracoNaviHide from settings first (preferred), then content
      const settingsObs = await ctx.settingsPropertyValueByAlias<string>('umbracoNaviHide');
      const contentObs = await ctx.contentPropertyValueByAlias<string>('umbracoNaviHide');

      this.observe(settingsObs, (val) => {
        if (val !== undefined) {
          this._hasToggleProperty = true;
          this._isHidden = val === '1';
        }
      }, 'observeSettingsHide');

      this.observe(contentObs, (val) => {
        // Only fall back to content if settings did not supply the property
        if (val !== undefined && !this._hasToggleProperty) {
          this._hasToggleProperty = true;
          this._isHidden = val === '1';
        }
      }, 'observeContentHide');
    });
  }

  #toggle = () => {
    if (!this.#blockEntryContext) return;
    const newVal = this._isHidden ? '0' : '1';
    // Try settings first; if there's no settings element, fall back to content
    try {
      this.#blockEntryContext.setSettingsPropertyValue('umbracoNaviHide', newVal);
    } catch {
      this.#blockEntryContext.setContentPropertyValue('umbracoNaviHide', newVal);
    }
  };

  render() {
    return html`
      <div class="wrapper ${this._isHidden ? 'is-hidden' : ''}">
        <umb-ref-list-block
          .label=${this.label ?? ''}
          .icon=${this.icon}
          .index=${this.index}
          .unpublished=${this.unpublished}
          .config=${this.config}
          .content=${this.content}
          .settings=${this.settings}>
        </umb-ref-list-block>
        ${this._hasToggleProperty ? html`
          <uui-button
            compact
            look="secondary"
            class="toggle-btn"
            label=${this._isHidden ? 'Enable block' : 'Disable block'}
            title=${this._isHidden ? 'Enable block' : 'Disable block'}
            @click=${this.#toggle}>
            <uui-icon
              name="icon-power"
              style="color: ${this._isHidden ? 'var(--uui-color-danger)' : 'inherit'}">
            </uui-icon>
          </uui-button>
        ` : ''}
      </div>
    `;
  }

  static styles = css`
    .wrapper {
      position: relative;
      display: block;
    }
    .wrapper.is-hidden {
      opacity: 0.5;
    }
    .toggle-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      z-index: 1;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'nc-block-list-toggle': NcBlockListToggleElement;
  }
}
```

> **Note:** The component only renders the toggle button when `_hasToggleProperty` is true — blocks without `umbracoNaviHide` on their content or settings element type will render identically to the built-in default view, with no visible change.

### Block Grid toggle component

Create `src/NestingContently.Umbraco/Client/src/nc-block-grid-toggle.element.ts`.

Block Grid blocks differ from Block List in two important ways:
1. The default appearance uses `umb-block-grid-block` (not `umb-ref-list-block`)
2. Nested areas (child blocks) are rendered by the grid's own mechanism — the custom view does not need to re-render areas manually; it only needs to re-render the block's own header/actions row

```typescript
import {
  css, customElement, html, LitElement, property, state,
} from '@umbraco-cms/backoffice/external/lit';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';
import { UMB_BLOCK_ENTRY_CONTEXT } from '@umbraco-cms/backoffice/block';
import type { UmbBlockDataType } from '@umbraco-cms/backoffice/block';
import type {
  UmbBlockEditorCustomViewElement,
  UmbBlockEditorCustomViewConfiguration,
} from '@umbraco-cms/backoffice/block-custom-view';
import '@umbraco-cms/backoffice/block-grid'; // registers umb-block-grid-block

@customElement('nc-block-grid-toggle')
export class NcBlockGridToggleElement
  extends UmbElementMixin(LitElement)
  implements UmbBlockEditorCustomViewElement {

  @property({ attribute: false }) content?: UmbBlockDataType;
  @property({ attribute: false }) settings?: UmbBlockDataType;
  @property({ type: String }) label?: string;
  @property({ type: String }) icon?: string;
  @property({ type: Number, attribute: false }) index?: number;
  @property({ type: Boolean }) unpublished?: boolean;
  @property({ attribute: false }) config?: UmbBlockEditorCustomViewConfiguration;

  #blockEntryContext?: typeof UMB_BLOCK_ENTRY_CONTEXT.TYPE;

  @state() private _isHidden = false;
  @state() private _hasToggleProperty = false;

  constructor() {
    super();
    this.consumeContext(UMB_BLOCK_ENTRY_CONTEXT, async (ctx) => {
      this.#blockEntryContext = ctx;

      const settingsObs = await ctx.settingsPropertyValueByAlias<string>('umbracoNaviHide');
      const contentObs = await ctx.contentPropertyValueByAlias<string>('umbracoNaviHide');

      this.observe(settingsObs, (val) => {
        if (val !== undefined) {
          this._hasToggleProperty = true;
          this._isHidden = val === '1';
        }
      }, 'observeSettingsHide');

      this.observe(contentObs, (val) => {
        if (val !== undefined && !this._hasToggleProperty) {
          this._hasToggleProperty = true;
          this._isHidden = val === '1';
        }
      }, 'observeContentHide');
    });
  }

  #toggle = () => {
    if (!this.#blockEntryContext) return;
    const newVal = this._isHidden ? '0' : '1';
    try {
      this.#blockEntryContext.setSettingsPropertyValue('umbracoNaviHide', newVal);
    } catch {
      this.#blockEntryContext.setContentPropertyValue('umbracoNaviHide', newVal);
    }
  };

  render() {
    return html`
      <div class="wrapper ${this._isHidden ? 'is-hidden' : ''}">
        <umb-block-grid-block
          .label=${this.label ?? ''}
          .icon=${this.icon}
          .content=${this.content}
          .settings=${this.settings}
          .config=${this.config}>
        </umb-block-grid-block>
        ${this._hasToggleProperty ? html`
          <uui-button
            compact
            look="secondary"
            class="toggle-btn"
            label=${this._isHidden ? 'Enable block' : 'Disable block'}
            title=${this._isHidden ? 'Enable block' : 'Disable block'}
            @click=${this.#toggle}>
            <uui-icon
              name="icon-power"
              style="color: ${this._isHidden ? 'var(--uui-color-danger)' : 'inherit'}">
            </uui-icon>
          </uui-button>
        ` : ''}
      </div>
    `;
  }

  static styles = css`
    .wrapper {
      position: relative;
      display: block;
    }
    .wrapper.is-hidden {
      opacity: 0.5;
    }
    .toggle-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      z-index: 1;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'nc-block-grid-toggle': NcBlockGridToggleElement;
  }
}
```

> **Important:** The exact API of `umb-block-grid-block` (its accepted properties) needs to be verified against the v17 source. Check `@umbraco-cms/backoffice/block-grid` exports after installing the package. If `umb-block-grid-block` does not exist or has a different name, check `src/Umbraco.Web.UI.Client/src/packages/block/block-grid/components/` in the Umbraco source.

---

## 2.5 — Build and verify

```bash
cd src/NestingContently.Umbraco/Client
npm run build
```

**Expected outputs in `App_Plugins/NestingContently/backoffice/`:**
- `nesting-contently.js`
- `nesting-contently.js.map`
- `umbraco-package.json`

The `nesting-contently.js` file should not bundle any `@umbraco-cms/*` imports (they are marked external and will be resolved by the backoffice at runtime).
