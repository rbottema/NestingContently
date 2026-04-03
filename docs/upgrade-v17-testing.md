---
title: Testing Checklist — Umbraco 17 Upgrade
description: Step-by-step manual testing checklist for verifying NestingContently on Umbraco 17.
ms.date: 2025-06-01
ms.topic: how-to
---

Branch: `v17/dev` · See [`upgrade-v17-overview.md`](./upgrade-v17-overview.md) for what changed and why.

---

## Prerequisites

| Tool | Required version |
|---|---|
| .NET SDK | 10.x (`dotnet --version` should show `10.x`) |
| Node.js | 22+ |
| npm | 10+ |

---

## Step 1 — Verify the build

```bash
# From the repository root — this runs npm install + Vite build + dotnet compile
dotnet build src/NestingContently.Umbraco/NestingContently.Umbraco.csproj
```

✅ **Expected:**
- MSBuild prints `Restoring npm packages in Client/...` then `Building frontend assets with Vite...`
- Build succeeds with 0 errors, 0 warnings
- `src/NestingContently.Umbraco/wwwroot/` contains `nesting-contently.js` and `umbraco-package.json`

---

## Step 2 — Start the test site

```bash
dotnet run --project examples/NestingContently.TestSite
```

Umbraco installs unattended on first run — no setup wizard appears. Admin credentials:

- URL: `https://localhost:44365/umbraco`
- Email: `test@test.test`
- Password: `test@test.test`

> **Note — reset:** To start fresh, stop the site and delete `examples/NestingContently.TestSite/umbraco/Data/Umbraco.sqlite.db`, then run again. Umbraco reinstalls automatically.

---

## Step 3 — Confirm extensions are registered

1. Log into the backoffice at `/umbraco`
2. Go to **Settings → Extension Insights** (or search "Extension Insights")
3. Confirm both extensions appear:
   - `NestingContently.BlockEditorCustomView.List`
   - `NestingContently.BlockEditorCustomView.Grid`

Also in the **Network** tab (F12): filter by `nesting-contently` — both `nesting-contently.js` and `umbraco-package.json` should return HTTP 200.

✅ **Pass:** Both extensions listed, assets served successfully, no console errors.

---

## Step 4 — Set up test content types

**Element Type with toggle on content:**
1. Settings → Document Types → Create → **Element Type** → name it **Test Block**
2. Add two properties: `heading` (Textstring) and `umbracoNaviHide` (True/False) ← alias must be exact
3. Save

**Block List data type:**
1. Settings → Data Types → Create → name **Test Block List**, editor **Block List**
2. Add block → select **Test Block** → Submit → Save

**Document Type:**
1. Settings → Document Types → Create → **Document Type** → name **Test Page**
2. Add property: `blocks` (editor: **Test Block List**)
3. Structure tab → check **Allow as root** → Save

**Test content:**
1. Content → Create → **Test Page** → name **Home**
2. Add 3–4 blocks to the **Blocks** field, fill in Heading values

---

## Step 5 — Test Block List toggle

1. In the Home content node, look at the **Blocks** property
2. Each block row should show a **⏻ power button** in the top-right corner
3. Click it → block dims to 50% opacity, tooltip changes to "Enable block"
4. Click again → block returns to full opacity
5. Toggle a block, then click **Save** (Save button should have become active on toggle)

✅ **Pass:** Button visible, opacity changes, save triggers on toggle.

> **If no button appears:** Check Extension Insights (Step 3) and the browser console for errors.

---

## Step 6 — Test toggle on settings element type

1. Create another Element Type named **Block Settings** with only one property: `umbracoNaviHide` (True/False)
2. Settings → Data Types → **Test Block List** → click the Test Block entry → set **Settings model** to **Block Settings** → Save
3. Back on Home content — add or open a block
4. The toggle button should still appear (now reads from settings, not content)

✅ **Pass:** Toggle appears and functions when `umbracoNaviHide` is on the settings model.

---

## Step 7 — Test blocks without `umbracoNaviHide`

1. Create another Element Type **Plain Block** with only `heading` — no `umbracoNaviHide`
2. Add **Plain Block** to the **Test Block List** data type as a second block type
3. Add a Plain Block entry to the Home content
4. Plain Block rows should show **no power button**
5. Test Block rows should still show the button

✅ **Pass:** No button on Plain Block. No JS errors. Test Block buttons unaffected.

---

## Step 8 — Test frontend rendering (value converters)

1. In `examples/NestingContently.TestSite/Views/`, ensure a template exists for **Test Page** that renders the `blocks` property. If not, create `Views/TestPage.cshtml`:

   ```cshtml
   @inherits Umbraco.Cms.Web.Common.Views.UmbracoViewPage
   @using Umbraco.Cms.Core.Models.Blocks
   @{ var blocks = Model.Value<BlockListModel>("blocks"); }
   @foreach (var block in blocks ?? Enumerable.Empty<BlockListItem>())
   {
       <div>@block.Content?.Value("heading")</div>
   }
   ```

2. In the backoffice, disable one block (toggle → dimmed)
3. **Save & Publish** the page
4. Open the frontend URL — the disabled block's heading should **not appear**
5. Re-enable the block → publish → reload frontend — it should **reappear**

✅ **Pass:** Hidden blocks absent from frontend. Toggle state persists across publish.

---

## Step 9 — Test Block Grid (if configured)

Set up a Block Grid data type (same element types as above) and add a `gridBlocks` property to **Test Page**.

1. Add blocks with nested areas (if available)
2. Toggle button should appear at every nesting level
3. Disable a nested block → publish → verify it does not appear on the frontend inside its parent's area

✅ **Pass:** Toggle visible at all depths. Server-side recursive filtering works.

---

## Step 10 — Test the known limitation (custom view conflict)

In `examples/NestingContently.TestSite/App_Plugins/TestCustomView/` create:

**`umbraco-package.json`:**
```json
{
  "name": "Test.CustomView",
  "extensions": [{
    "type": "blockEditorCustomView",
    "alias": "Test.CustomView.TestBlock",
    "name": "Test Block Custom View",
    "element": "/App_Plugins/TestCustomView/test-custom-view.js",
    "forContentTypeAlias": "testBlock",
    "forBlockEditor": "block-list"
  }]
}
```
*(Use the actual alias of your Test Block element type — check in Settings → Document Types)*

**`test-custom-view.js`:**
```javascript
import { LitElement, html } from '@umbraco-cms/backoffice/external/lit';
class TestCustomView extends LitElement {
  render() { return html`<div style="padding:8px;background:#eee">Custom View (no toggle)</div>`; }
}
customElements.define('test-custom-view', TestCustomView);
export default TestCustomView;
```

Restart the test site. Test Block entries now show the grey box — **no toggle button**. This is expected and documented behaviour (`weight: -100` loses to any custom view at `weight ≥ 0`).

Delete the `App_Plugins/TestCustomView/` folder and restart — toggle buttons return.

✅ **Pass:** Custom view takes precedence. No errors. Other block types unaffected.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Power button doesn't appear on any block | Extension not loaded | Check Extension Insights; check browser console for import errors; verify `wwwroot/umbraco-package.json` exists |
| `nesting-contently.js` returns 404 | Vite build didn't run | Run `npm run build` in `Client/`; verify `outDir: '../wwwroot'` in `vite.config.ts` |
| Toggle clicks do nothing | `UMB_BLOCK_ENTRY_CONTEXT` not resolved | Check browser console — look for context token errors |
| Hidden blocks still render on frontend | Value converter not running | Confirm `NestingContentlyBlockListPropertyValueConverter` is registered; check it overrides `ConvertIntermediateToObject` |
| Umbraco won't start | Database schema mismatch or stale install | Delete `examples/NestingContently.TestSite/umbraco/Data/Umbraco.sqlite.db` and restart; Umbraco reinstalls automatically |
| Build error: `npm ci` lock file mismatch | `package-lock.json` out of sync | The targets file uses `npm install`, not `npm ci` — no action needed; if you changed `package.json` manually, run `npm install` in `Client/` first |
| `DirectoryNotFoundException: wwwroot/media/` on startup | Media folder missing | Create `examples/NestingContently.TestSite/wwwroot/media/` as an empty directory |
| `InMemoryAuto requires Umbraco.Cms.DevelopmentMode.Backoffice` on startup | Wrong ModelsMode configured | Confirm `ModelsMode: SourceCodeAuto` is set in `appsettings.Development.json`; the `DevelopmentMode.Backoffice` package is not referenced in this repo due to a Roslyn version conflict |
