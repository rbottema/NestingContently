# Upgrading NestingContently to Umbraco 17 (Bellissima)

## Overview

NestingContently currently targets Umbraco 12, which uses the AngularJS-based backoffice. Umbraco 14 introduced "Bellissima" — a complete rewrite of the backoffice using Web Components (Lit), replacing AngularJS entirely. This document describes what must change and why.

## Documents in this folder

| File | Contents |
|---|---|
| [upgrade-v17-overview.md](./upgrade-v17-overview.md) | This file — context, architectural shift, phase summary |
| [upgrade-v17-phase1-dotnet.md](./upgrade-v17-phase1-dotnet.md) | Phase 1 — C# / .NET updates |
| [upgrade-v17-phase2-frontend.md](./upgrade-v17-phase2-frontend.md) | Phase 2 — Frontend rewrite (Vite + Lit + TypeScript) |
| [upgrade-v17-phase3-build-testsite.md](./upgrade-v17-phase3-build-testsite.md) | Phase 3 — Build integration and test site update |
| [upgrade-v17-phase4-readme.md](./upgrade-v17-phase4-readme.md) | Phase 4 — README and version updates |
| [upgrade-v17-testing.md](./upgrade-v17-testing.md) | Testing instructions — step-by-step for a developer new to this project |

---

## The Core Architectural Problem

### How the v12 backoffice extension worked

In v12, NestingContently added a toggle button to every block's action bar by **patching AngularJS templates at runtime**. During Angular's module initialisation, the package iterated over the `umbraco` module's `_invokeQueue` and found the `umbBlockListRow` and `umbBlockGridEntry` component registrations. It then replaced the compiled template string — inserting an `<nc-toggle>` AngularJS component into the actions `<div>` of each block.

```typescript
// v12: app.ts — AngularJS template injection (no longer possible)
for (let q of angular.module('umbraco')._invokeQueue) {
  if (queueItem === 'umbBlockListRow') {
    q[2][1].template = q[2][1].template.replace(blPattern, blString);
  }
}
```

This approach is **completely gone** in Bellissima.

### What changed in v14+

The Bellissima backoffice is built on Web Components and a declarative extension registry. Every UI element, including block editors, is a standalone web component. There is **no AngularJS module**, no `_invokeQueue`, and no mechanism to inject into an existing component's rendered output.

The block action bar (edit, settings, copy, delete buttons) is hardcoded inside the `umb-block-list-entry` and `umb-block-grid-block-entry` web components — there is no slot or extension point to inject additional buttons into it.

### The solution: `blockEditorCustomView`

The only available extension type for per-block UI customisation in Bellissima is [`blockEditorCustomView`](https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-types/block-custom-view). This extension type **replaces the entire visual representation** of a block (not just augments it).

The new implementation must:

1. Re-render the default block appearance (using Umbraco's built-in `umb-ref-list-block` for Block List, `umb-block-grid-block` for Block Grid)
2. Overlay the power-toggle button on top
3. Read and write `umbracoNaviHide` via the `UMB_BLOCK_ENTRY_CONTEXT` context API
4. Apply 50% opacity styling when a block is hidden

### Known limitation

Because `blockEditorCustomView` is a single-slot extension (only one renders per block), NestingContently registers at `weight: -100` to act as a global fallback. If a developer or another package registers their own `blockEditorCustomView` for a specific element type alias at a higher weight (the default is 0), that view will win and NestingContently's toggle will **not appear** for those blocks.

This is an inherent constraint of the Bellissima extension architecture and cannot be worked around without significant complexity (e.g., requiring users to import NestingContently's view into their own custom view).

---

## Summary of Changes

| Area | v12 (current) | v17 (target) |
|---|---|---|
| Backoffice framework | AngularJS | Lit Web Components |
| Extension mechanism | AngularJS template patching | `blockEditorCustomView` extension type |
| Manifest registration | `IManifestFilter` C# class | Auto-discovered `umbraco-package.json` |
| Build tool | Gulp + Browserify | Vite |
| .NET target | `net7.0` | `net9.0` |
| Umbraco NuGet | `12.*` | `17.*` |
| Property value converters | Works as-is (logic unchanged) | Minor constructor signature fixes only |
| Toggle scope | All blocks (injected globally) | All blocks without a higher-weight custom view |

---

## Phase Summary

| Phase | Work |
|---|---|
| [Phase 1](./upgrade-v17-phase1-dotnet.md) | Update SDK, NuGet refs, remove `IManifestFilter`, fix value converter constructors |
| [Phase 2](./upgrade-v17-phase2-frontend.md) | Delete Gulp/AngularJS frontend, set up Vite + Lit, implement Web Components, create `umbraco-package.json` |
| [Phase 3](./upgrade-v17-phase3-build-testsite.md) | Update MSBuild integration for Vite, update test site project |
| [Phase 4](./upgrade-v17-phase4-readme.md) | Update README, version.json |
