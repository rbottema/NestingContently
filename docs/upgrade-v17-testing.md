# Testing Instructions — Umbraco 17 Upgrade

← [Phase 4](./upgrade-v17-phase4-readme.md) | [Overview](./upgrade-v17-overview.md)

These instructions are written for a developer who is **new to the NestingContently project**. Follow them in order after all four phases of the upgrade are complete.

---

## Prerequisites

Before starting, ensure you have the following installed:

| Tool | Version | Where to get it |
|---|---|---|
| .NET SDK | 9.x | https://dotnet.microsoft.com/download |
| Node.js | 20+ | https://nodejs.org |
| npm | 10+ | Included with Node.js |
| Git | Any recent | https://git-scm.com |
| A browser | Chrome or Edge recommended | — |

A database is required for the Umbraco test site. The easiest option is **SQLite** (zero configuration, built into .NET). SQL Server also works if you have it available.

---

## Step 1 — Verify the Build

### 1a. Build the .NET package

From the repository root:

```bash
dotnet build src/NestingContently.Umbraco/NestingContently.Umbraco.csproj
```

✅ **Expected:** Build succeeds. No errors. Nullable warnings are acceptable.

### 1b. Build the frontend assets manually

```bash
cd src/NestingContently.Umbraco/Client
npm install
npm run build
```

✅ **Expected:**
- No TypeScript errors
- The following files are created:
  - `App_Plugins/NestingContently/backoffice/nesting-contently.js`
  - `App_Plugins/NestingContently/backoffice/nesting-contently.js.map`
  - `App_Plugins/NestingContently/backoffice/umbraco-package.json`

### 1c. Full solution build (MSBuild-driven)

Return to the repository root:

```bash
cd D:\Projects\NestingContently
dotnet build
```

✅ **Expected:**
- MSBuild runs `npm ci` and then `npm run build` automatically (you will see output from Vite)
- Both `NestingContently.Umbraco` and `NestingContently.TestSite` build with no errors

---

## Step 2 — Set Up the Test Site

### 2a. Start the test site

```bash
dotnet run --project examples/NestingContently.TestSite
```

Open the URL shown in the terminal (typically `https://localhost:44391` or `http://localhost:5000`).

### 2b. Complete the Umbraco installer

On first run, Umbraco shows a setup wizard:

1. Choose a **database** — select **SQLite** for the simplest setup (no configuration needed)
2. Create an **admin account** — use any email and a strong password, e.g.:
   - Email: `admin@test.local`
   - Password: `Password1234!`
3. Click through to finish — Umbraco will create the database and start

### 2c. Log into the backoffice

Navigate to `/umbraco` (e.g., `https://localhost:44391/umbraco`) and log in with the credentials you just created.

### 2d. Create an Element Type with `umbracoNaviHide`

1. Go to **Settings** (gear icon in the left sidebar)
2. Under **Document Types**, click **Create** → **Element Type**
3. Name it **Test Block**
4. Under the default group, add two properties:
   - **Heading** — alias `heading`, editor type **Textstring**
   - **Hide Block** — alias `umbracoNaviHide` *(must be exactly this)*, editor type **True/False**
5. Save

### 2e. Create a Block List Data Type

1. Go to **Settings → Data Types**
2. Click **Create** → **New Data Type**
3. Name it **Test Block List**, select the **Block List** editor
4. Under **Available Blocks**, click **Add Block**
5. Select **Test Block** → click **Submit**
6. Save the data type

### 2f. Create a Block Grid Data Type *(optional but recommended)*

1. Create another data type, name it **Test Block Grid**, select **Block Grid**
2. Add **Test Block** as a block type
3. Save

### 2g. Create a Document Type

1. Go to **Settings → Document Types** → **Create** → **Document Type**
2. Name it **Test Page**
3. Add a property:
   - Label: **Blocks**, alias: `blocks`, editor: **Test Block List**
4. *(Optional)* Add another property:
   - Label: **Grid Blocks**, alias: `gridBlocks`, editor: **Test Block Grid**
5. Under the **Structure** tab, check **Allow as root**
6. Save

### 2h. Create test content

1. Go to **Content** (document icon)
2. Click **Create → Test Page**
3. Name it **Home**
4. In the **Blocks** field, add 3–4 blocks using the **Add block** button. Fill in a Heading value for each.
5. Save (not publish yet — we'll test that later)

---

## Step 3 — Test the Toggle Button (Block List)

1. In the **Home** content node, look at the **Blocks** property
2. Hover over a block entry — you should see the **power button** (⏻ icon) in the top-right corner of each block row

   > If no button appears, check the browser console (F12 → Console) for errors. Also check **Settings → Extension Insights** to confirm `NestingContently.BlockEditorCustomView.List` is listed as a registered extension.

3. **Click the power button** on one block
   - The block should become **50% opacity** (visually dimmed)
   - The button tooltip should change to "Enable block"

4. **Click the button again** — the block returns to full opacity, tooltip returns to "Disable block"

5. With one block disabled, click **Save** — the save button should have been enabled (form marked dirty) when you toggled the block

✅ **Pass criteria:** Power button visible, opacity changes on toggle, save becomes available after toggling

---

## Step 4 — Test `umbracoNaviHide` on Settings Element Type

This tests that the toggle works when `umbracoNaviHide` lives on the **settings** model rather than the content model.

1. Go to **Settings → Document Types** → **Create → Element Type**
2. Name it **Block Settings**, add one property:
   - **Hide Block** — alias `umbracoNaviHide`, editor **True/False**
3. Save

4. Go to **Settings → Data Types → Test Block List**
5. Click on the **Test Block** block type
6. Under **Settings model**, pick **Block Settings**
7. Save

8. Back on the **Home** content page, open or add a block
9. The toggle button should still appear (it now reads from settings, not content)

✅ **Pass criteria:** Toggle button appears and functions when `umbracoNaviHide` is on the settings element type

---

## Step 5 — Test Blocks Without `umbracoNaviHide`

This verifies no errors occur and no button appears when a block doesn't have the property.

1. Go to **Settings → Document Types → Create → Element Type**
2. Name it **Plain Block**, add one property: **Heading** (alias `heading`, Textstring) — **do not** add `umbracoNaviHide`
3. Save

4. Go to **Test Block List** data type, add **Plain Block** as a second block type
5. On the **Home** content page, add a **Plain Block** entry (use the Add block selector to pick Plain Block)

6. Observe the block row — there should be **no power button** on Plain Block entries
7. Toggle buttons should still appear on Test Block entries

✅ **Pass criteria:** No toggle button on Plain Block. No JS errors in browser console. Test Block buttons unaffected.

---

## Step 6 — Test Frontend Rendering (Value Converters)

This verifies that hidden blocks do not appear on the public-facing website.

1. First, make sure your test site has a view that renders the `blocks` property. Check `examples/NestingContently.TestSite/Views/` for a template. If none exists, create a minimal one:

   ```cshtml
   @* Views/TestPage.cshtml *@
   @inherits Umbraco.Cms.Web.Common.Views.UmbracoViewPage
   @using Umbraco.Cms.Core.Models.Blocks

   @{
       var blocks = Model.Value<BlockListModel>("blocks");
   }

   @foreach (var block in blocks ?? Enumerable.Empty<BlockListItem>())
   {
       <div>@block.Content?.Value("heading")</div>
   }
   ```

2. In the backoffice, on the **Home** page, **disable one block** (toggle to hidden/dimmed state)
3. **Publish** the page (click Save & Publish)
4. Open the frontend URL (e.g., `https://localhost:44391`)
5. The disabled block's heading should **not appear** in the rendered output
6. Re-enable the block in the backoffice, publish again
7. Reload the frontend — the block **should reappear**

✅ **Pass criteria:** Hidden blocks are absent from frontend. Visible blocks render normally. Toggle state persists across save/publish cycles.

---

## Step 7 — Test Block Grid Toggle *(if Block Grid was configured)*

1. On the **Home** content page, find the **Grid Blocks** property
2. Add 3–4 blocks using the Block Grid editor
3. If any blocks support nested areas, add blocks inside areas too
4. Verify the **power button** appears on each block at every level

5. Toggle a block at the root level — it should dim
6. Toggle a nested block (inside an area) — it should also dim independently

✅ **Pass criteria:** Toggle button visible and functional at all nesting depths in Block Grid

---

## Step 8 — Test Block Grid Server-Side Filtering

1. Disable a block that is **nested inside an area** of another (visible) block
2. Publish the page
3. On the frontend, the parent block should render, but the hidden child block should not appear inside its area

✅ **Pass criteria:** `NestingContentlyBlockGridPropertyValueConverter` recursively filters hidden blocks at all nesting depths

---

## Step 9 — Test Custom View Conflict *(Known Limitation)*

This verifies the documented limitation: a higher-weight custom view takes precedence over NestingContently's toggle.

1. Create a minimal custom view. In `examples/NestingContently.TestSite/App_Plugins/TestCustomView/`, create two files:

   **`umbraco-package.json`:**
   ```json
   {
     "name": "Test.CustomView",
     "extensions": [
       {
         "type": "blockEditorCustomView",
         "alias": "Test.CustomView.TestBlock",
         "name": "Test Block Custom View",
         "element": "/App_Plugins/TestCustomView/test-custom-view.js",
         "forContentTypeAlias": "testBlock",
         "forBlockEditor": "block-list"
       }
     ]
   }
   ```
   *(Use the actual alias of your Test Block element type — check in Document Types)*

   **`test-custom-view.js`:**
   ```javascript
   import { LitElement, html, css } from '@umbraco-cms/backoffice/external/lit';
   class TestCustomView extends LitElement {
     render() { return html`<div style="padding:8px;background:#eee">Custom View (no toggle)</div>`; }
   }
   customElements.define('test-custom-view', TestCustomView);
   export default TestCustomView;
   ```

2. Restart the test site
3. On the **Home** content page, blocks using **Test Block** now show the custom view (grey box, no toggle button) — **this is the expected and documented behaviour**
4. Blocks using other element types (e.g., **Plain Block**) are unaffected and still use NestingContently's view (though Plain Block has no toggle since it lacks `umbracoNaviHide`)

5. Delete the `App_Plugins/TestCustomView/` folder and restart — toggle buttons return to Test Block entries

✅ **Pass criteria:** Custom view at default weight supersedes NestingContently for that element type. No errors. Other block types unaffected.

---

## Step 10 — Browser Console and Extension Registry Checks

Throughout all tests, keep the browser developer tools open (F12):

### Console tab
- There should be **no errors** mentioning `nesting-contently`, `nc-block-list-toggle`, `nc-block-grid-toggle`, or any import failures
- Warnings from Umbraco itself are expected and can be ignored

### Network tab
- Filter by `nesting-contently` — the JS file should return **HTTP 200**
- The `umbraco-package.json` file should also return **HTTP 200**

### Extension Insights
1. Go to **Settings → Extension Insights** in the backoffice
2. Confirm that both extensions are registered:
   - `NestingContently.BlockEditorCustomView.List`
   - `NestingContently.BlockEditorCustomView.Grid`

✅ **Pass criteria:** No console errors, both extensions visible in Extension Insights, assets served successfully

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Power button doesn't appear on any blocks | Extension not loaded — check Extension Insights | Ensure `umbraco-package.json` is in `App_Plugins/NestingContently/backoffice/` and restart the site |
| `nesting-contently.js` returns 404 | Vite build didn't run or output path is wrong | Run `npm run build` in `Client/` and verify `outDir` in `vite.config.ts` |
| TypeScript errors during `npm run build` | `umb-ref-list-block` or `umb-block-grid-block` import not found | Verify the element is exported from `@umbraco-cms/backoffice/block-list` or `block-grid` in the installed v17 package |
| Toggle button appears but clicking does nothing | `UMB_BLOCK_ENTRY_CONTEXT` not resolved | Check browser console — context may not be available in that rendering mode |
| Hidden blocks still render on frontend | Value converter not running | Confirm `NestingContentlyBlockListPropertyValueConverter` overrides the base class and is auto-registered (implements `IPropertyValueConverter`) |
| Build error: constructor parameters don't match | Base class API changed in v17 | See [Phase 1.3](./upgrade-v17-phase1-dotnet.md#13--update-property-value-converters) — match constructor to what the v17 base class requires |
| Umbraco won't start after upgrade | Database schema migration failed | Delete the SQLite `.db` file from `umbraco/Data/` and let Umbraco recreate it |
