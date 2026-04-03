A big gap in Umbraco's Block editors is the ability to disable individual blocks — keep them in the editor, but hide them on the front end. Nesting Contently fills that gap by adding a toggle button to each block in Block List and Block Grid editors.

# Getting started

- Install via your CLI of choice:
  - `dotnet add package NestingContently.Umbraco`
  - `Install-Package NestingContently.Umbraco`
- Add a true/false property to the block element type (settings or content, either works)
- The property alias **must** be `umbracoNaviHide`
- That's it — the toggle button appears automatically in the backoffice for any block whose element type has that property

Nesting Contently ships with property value converters for Block List and Block Grid that remove hidden blocks before rendering on the front end. For Block Grid this works recursively, so nested blocks are correctly filtered at every level.

## Requirements

- Umbraco 17+ (Bellissima backoffice)
- .NET 10+

## How it works

The package registers a `blockEditorCustomView` extension at `weight: -100`, making it a global fallback for all blocks in both Block List and Block Grid editors.

When a block's element type has an `umbracoNaviHide` property, a power-button toggle overlay appears. Clicking it sets the property value to `1` (hidden) or `0` (visible) and dims the block in the editor when hidden. Blocks without the property are rendered identically to the built-in default view — no visible change.

> **Note:** If you or another package registers a `blockEditorCustomView` for a specific element type alias at `weight ≥ 0`, that view takes precedence and the Nesting Contently toggle will not appear for those blocks.

# What about older Umbraco versions?

- **Umbraco 10–13 (AngularJS backoffice):** use NestingContently v12.x
- **Umbraco 14–16 (Bellissima):** use NestingContently v14.x *(coming soon)*
- **Umbraco 17+ (Bellissima):** use NestingContently v17.x (this version)

Nesting Contently originally supported Umbraco v7 with the Nested Content editor. Support expanded through v8/9/10+ as Block List and Block Grid replaced Nested Content.
