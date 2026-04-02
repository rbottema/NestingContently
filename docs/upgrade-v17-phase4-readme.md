# Phase 4 — README and Version Updates

← [Phase 3](./upgrade-v17-phase3-build-testsite.md) | [Testing →](./upgrade-v17-testing.md)

---

## 4.1 — Update `version.json`

```json
{
  "version": "17.0.0",
  ...
}
```

This aligns the NuGet package version with the supported Umbraco major version, consistent with prior releases (v12.x.x supported Umbraco 12).

---

## 4.2 — Update `README.md`

The README should be updated to reflect the v14+ reality:

- The package now supports Umbraco 14+ (Bellissima backoffice)
- Setup is still the same from a content-editor perspective: add a True/False property with alias `umbracoNaviHide` to the block element type
- The implementation mechanism changed (now uses `blockEditorCustomView`) but this is invisible to users
- Document the known limitation: the toggle button will not appear on blocks that have a higher-weight `blockEditorCustomView` registered by another package or custom code

### Suggested README update for the "Getting started" section

```markdown
# Getting started

Installing and setting up the latest Nesting Contently version is straightforward:

- Install via your CLI of choice:
  - `dotnet add package NestingContently.Umbraco`
  - `Install-Package NestingContently.Umbraco`
- Add a true/false property to the block element (settings or content, either is fine)
- The property alias MUST be `umbracoNaviHide`
- Done. That's it. No more.
- Amaze your editors with the added flexibility

Nesting Contently v17+ supports **Umbraco 14 and later** (the Bellissima backoffice).
For Umbraco 10–13, use Nesting Contently v12.x.

Nesting Contently ships with property value converters for Block List and Block Grid,
which remove hidden blocks before rendering on the frontend. For Block Grid,
this works with infinitely nested blocks.

### Note on custom block views

Nesting Contently adds the toggle button by registering a `blockEditorCustomView`
extension at low priority (`weight: -100`). If you or another package has registered
a custom view for a specific block element type at the default weight (0) or higher,
that view will take precedence and the toggle button will not appear for those blocks.
```

---

## 4.3 — Update NuGet package metadata (if needed)

In `NestingContently.Umbraco.csproj`, review:

```xml
<Description>A property editor for toggling the display state of Block elements in Umbraco CMS</Description>
<PackageTags>umbraco umbraco-cms umbraco-marketplace block-list block-grid</PackageTags>
```

Consider adding `bellissima` or `umbraco-14` to tags for discoverability on the Umbraco Marketplace.
