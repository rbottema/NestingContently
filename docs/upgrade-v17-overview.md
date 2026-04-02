# NestingContently — Umbraco 17 Upgrade Notes

## Status

Implementation complete. **Manual testing remains** before this branch is ready to merge.

See [`upgrade-v17-testing.md`](./upgrade-v17-testing.md) for the test checklist.

---

## What changed (branch `v17/dev`)

### Architecture shift

In v12 the backoffice toggle was injected by patching AngularJS templates at runtime (iterating `angular.module('umbraco')._invokeQueue`). **This mechanism does not exist in Bellissima.**

The replacement is [`blockEditorCustomView`](https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-types/block-custom-view) — a Bellissima extension type that **replaces the entire block visual representation**. NestingContently registers two of these (one for Block List, one for Block Grid) at `weight: -100` so they act as a global fallback for all blocks.

### Known limitation

`blockEditorCustomView` is single-slot — only the highest-weight matching extension renders per block. Any developer or package that registers a `blockEditorCustomView` for a specific `forContentTypeAlias` at `weight ≥ 0` (the default) will override NestingContently for those blocks. The toggle button will not appear for them. This is a hard constraint of the Bellissima extension architecture.

### Changes made

| Area | Change |
|---|---|
| **SDK / runtime** | `global.json` → `10.0.104`; `Directory.Build.props` → `net10.0` |
| **Version** | `version.json` → `17.0.0` |
| **NuGet** | Replaced `Umbraco.Cms.Web.Website + BackOffice 12.*` with `Umbraco.Cms.Infrastructure 17.3.0` |
| **Backoffice registration** | Deleted `ManifestFilter.cs` + `Composer.cs` (`IManifestFilter` removed in v14); replaced with auto-discovered `wwwroot/umbraco-package.json` |
| **Constants.cs** | Removed `PackagePath` (no longer needed) |
| **Value converters** | Updated constructors to match v17 base class signatures; `IsVisible()` now requires `IPublishedValueFallback` parameter |
| **Frontend** | Deleted `Backoffice/` (Gulp + AngularJS); added `Client/` (Vite + Lit + TypeScript) |
| **Web components** | `nc-block-list-toggle` wraps `umb-ref-list-block`; `nc-block-grid-toggle` wraps `umb-block-grid-block`; shared base class handles `UMB_BLOCK_ENTRY_CONTEXT` observation |
| **Build** | `build/Microsoft.AspNetCore.ClientAssets.targets` runs `npm install` + `npm run build` (Vite) before `AssignTargetPaths`; output goes to `wwwroot/` served at `/App_Plugins/NestingContently/` via `StaticWebAssetBasePath` |
| **Test site** | Updated to `net10.0` + `Umbraco.Cms 17.3.0`; removed `Microsoft.ICU.ICU4C.Runtime` (built into .NET 10) |
| **README** | Rewritten for v17 — removed v7/v8 history, clean setup instructions, documented `weight: -100` limitation |

### Unresolved / watch points

- **`umb-block-grid-block` areas:** The default `umb-block-grid-block` element renders `<umb-block-grid-areas-container>` internally. Our custom view wraps it wholesale, so areas should render correctly — but this needs verification with actual nested blocks during manual testing.
- **Settings-first detection:** The context observation logic uses `settingsValues()` and `contentValues()` — if the block type is configured to have a settings model but the settings content type key resolves `null` before data loads, there may be a brief flash where no toggle appears. Check for visual flicker during testing.
- **`blockEditorCustomView` and the RTE block editor:** The two registered extensions use `forBlockEditor: "block-list"` and `"block-grid"`. If Umbraco adds a `block-rte` or similar editor type in future, it will not be covered.
