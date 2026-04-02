# Phase 1 — C# / .NET Updates

← [Overview](./upgrade-v17-overview.md) | [Phase 2 →](./upgrade-v17-phase2-frontend.md)

---

## 1.1 — Update .NET SDK and project targets

### `global.json`

```json
// Before
{ "sdk": { "version": "7.0.100", "rollForward": "latestFeature" } }

// After
{ "sdk": { "version": "9.0.100", "rollForward": "latestFeature" } }
```

### `version.json`

Change the version prefix to align with the supported Umbraco major:

```json
// Before
"version": "12.0.0"

// After  
"version": "17.0.0"
```

### `src/NestingContently.Umbraco/NestingContently.Umbraco.csproj`

```xml
<!-- Before -->
<TargetFramework>net7.0</TargetFramework>
<PackageReference Include="Umbraco.Cms.Web.Website" Version="12.*" />
<PackageReference Include="Umbraco.Cms.Web.BackOffice" Version="12.*" />

<!-- After -->
<TargetFramework>net9.0</TargetFramework>
<PackageReference Include="Umbraco.Cms.Web.Website" Version="17.*" />
<PackageReference Include="Umbraco.Cms.Web.BackOffice" Version="17.*" />
```

### `examples/NestingContently.TestSite/NestingContently.TestSite.csproj`

```xml
<!-- Before -->
<TargetFramework>net7.0</TargetFramework>
<PackageReference Include="Umbraco.Cms" Version="12.*" />

<!-- After -->
<TargetFramework>net9.0</TargetFramework>
<PackageReference Include="Umbraco.Cms" Version="17.*" />
```

---

## 1.2 — Remove `IManifestFilter` registration

`IManifestFilter` and `PackageManifest` were removed in Umbraco v14. The replacement is the auto-discovered `umbraco-package.json` file (created in Phase 2).

### Delete these files entirely

- `src/NestingContently.Umbraco/ManifestFilter.cs`
- `src/NestingContently.Umbraco/Composer.cs`

### Simplify `Constants.cs`

`PackagePath` is no longer needed (it was only used by `ManifestFilter`). `ProductName` can be kept for telemetry purposes in `umbraco-package.json`.

```csharp
// Before
public static class Constants
{
    public const string ProductName = "NestingContently";
    public const string Name = "Nesting Contently";
    public const string PackagePath = "/App_Plugins/NestingContently/backoffice/";
}

// After
public static class Constants
{
    public const string ProductName = "NestingContently";
    public const string Name = "Nesting Contently";
}
```

> If `Constants` ends up unused after the frontend changes, the file can be deleted entirely.

---

## 1.3 — Update property value converters

The filtering logic (filtering out blocks where `umbracoNaviHide == "1"` via `IsVisible()`) is unchanged. However, the **base class constructor signatures** for `BlockListPropertyValueConverter` and `BlockGridPropertyValueConverter` changed between v12 and v17.

After updating the NuGet references, build the project and address any compiler errors in:

- `src/NestingContently.Umbraco/Editor/NestingContentlyBlockListPropertyValueConverter.cs`
- `src/NestingContently.Umbraco/Editor/NestingContentlyBlockGridPropertyValueConverter.cs`

### What to check

The v12 constructors were:

```csharp
// NestingContentlyBlockListPropertyValueConverter — v12
public NestingContentlyBlockListPropertyValueConverter(
    IProfilingLogger logger,
    IContentTypeService contentTypeService,
    BlockEditorConverter blockConverter)
    : base(logger, blockConverter, contentTypeService) { }

// NestingContentlyBlockGridPropertyValueConverter — v12
public NestingContentlyBlockGridPropertyValueConverter(
    IProfilingLogger logger,
    BlockEditorConverter blockConverter,
    IJsonSerializer jsonSerializer)
    : base(logger, blockConverter, jsonSerializer) { }
```

In v14+, `BlockEditorConverter` was refactored and some constructor parameters changed. Match the constructor to whatever the base class requires in v17 — the compiler will tell you exactly what is wrong.

### What does NOT change

The `ConvertIntermediateToObject` override and the `IsVisible()` / filtering logic is all standard Umbraco API and does not require changes. The `BlockListModel`, `BlockGridModel`, `BlockGridArea`, and `BlockGridItem` types are still present in v17.

---

## Verification

After Phase 1 is complete, the following should be true:

```bash
dotnet build src/NestingContently.Umbraco/NestingContently.Umbraco.csproj
```

- **Expected:** Build succeeds (no `ManifestFilter`, no `Composer`, constructors match v17 base classes)
- The test site will not build yet — the frontend assets (`App_Plugins/...`) do not exist until Phase 2 is complete
