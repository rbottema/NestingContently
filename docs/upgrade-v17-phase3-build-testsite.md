# Phase 3 — Build Integration and Test Site Update

← [Phase 2](./upgrade-v17-phase2-frontend.md) | [Phase 4 →](./upgrade-v17-phase4-readme.md)

---

## 3.1 — Update MSBuild build integration

The existing `build/Microsoft.AspNetCore.ClientAssets.targets` file drives `npm ci` + `gulp build` as part of the .NET build. It must be updated to drive `npm ci` + `npm run build` (Vite) from the new `Client/` folder instead of the old `Backoffice/` folder.

Replace the contents of `src/NestingContently.Umbraco/build/Microsoft.AspNetCore.ClientAssets.targets` with:

```xml
<Project>
  <!--
    Restores npm packages before the build starts.
    Runs: npm ci (clean install from package-lock.json)
  -->
  <Target Name="ClientAssetsRestore" BeforeTargets="Build">
    <Message Importance="high" Text="Restoring npm packages in Client/..." />
    <Exec Command="npm ci --no-fund --no-audit --prefer-offline"
          WorkingDirectory="$(MSBuildThisFileDirectory)..\Client" />
  </Target>

  <!--
    Runs the Vite build before static web assets are resolved.
    Output lands in App_Plugins/NestingContently/backoffice/ via vite.config.ts outDir.
  -->
  <Target Name="ClientAssetsBuild" BeforeTargets="AssignTargetPaths" DependsOnTargets="ClientAssetsRestore">
    <Message Importance="high" Text="Building frontend assets with Vite..." />
    <Exec Command="npm run build"
          WorkingDirectory="$(MSBuildThisFileDirectory)..\Client" />
  </Target>
</Project>
```

### Also remove the `ClientAssetsBuildOutputPath` target from the `.csproj`

In v12, a separate MSBuild target wrote the Vite/Gulp output path into a JS config file. This is no longer needed because the output path is hardcoded in `vite.config.ts`:

```xml
<!-- Remove this entire target from NestingContently.Umbraco.csproj: -->
<Target Name="ClientAssetsBuildOutputPath" AfterTargets="ClientAssetsBuild">
  <WriteLinesToFile File="Backoffice\gulp\config.outputPath.js" Lines="..." Overwrite="true" />
</Target>
```

### Re-import the targets file

The `.csproj` `Import` for the targets file can stay, as it now points to the updated file:

```xml
<Import Project="build\Microsoft.AspNetCore.ClientAssets.targets" />
```

### Verify `StaticWebAssetBasePath`

The `.csproj` should already have this (it serves the compiled assets at the correct path):

```xml
<StaticWebAssetBasePath>App_Plugins/NestingContently</StaticWebAssetBasePath>
```

This maps the `App_Plugins/NestingContently/backoffice/` output from Vite to the path where Umbraco expects to find the package assets. No change needed here.

---

## 3.2 — Update the test site

### `examples/NestingContently.TestSite/NestingContently.TestSite.csproj`

```xml
<!-- Before -->
<TargetFramework>net7.0</TargetFramework>
<PackageReference Include="Umbraco.Cms" Version="12.*" />

<!-- After -->
<TargetFramework>net9.0</TargetFramework>
<PackageReference Include="Umbraco.Cms" Version="17.*" />
```

Remove the `Microsoft.ICU.ICU4C.Runtime` package reference if it is no longer needed for .NET 9 (ICU globalization is built into .NET 9 for most platforms).

### Database

The test site uses an Umbraco database. On first run with v17, Umbraco will detect the old schema and attempt a migration. If the existing database is not compatible with v17, delete it and let Umbraco recreate it:

- SQLite: delete `examples/NestingContently.TestSite/umbraco/Data/Umbraco.sqlite.db`
- SQL Server: drop and recreate the database, then update the connection string in `appsettings.json`

### Content re-configuration

After the database migration or fresh install, the Block List / Block Grid data types and element types need to be configured with `umbracoNaviHide`. See [Testing Step 2](./upgrade-v17-testing.md#step-2--set-up-the-test-site) for full instructions.

---

## 3.3 — Full solution build verification

After both Phase 2 (frontend) and Phase 3 (build integration) are complete:

```bash
cd D:\Projects\NestingContently
dotnet build
```

**Expected:**
1. MSBuild triggers `ClientAssetsRestore` → runs `npm ci` in `Client/`
2. MSBuild triggers `ClientAssetsBuild` → runs `npm run build` in `Client/`
3. Vite outputs `App_Plugins/NestingContently/backoffice/nesting-contently.js` and `umbraco-package.json`
4. .NET compiles both projects with no errors
5. Static web assets are registered at `App_Plugins/NestingContently/...`

```bash
dotnet run --project examples/NestingContently.TestSite
```

**Expected:** Umbraco starts, backoffice loads, no 404s for `nesting-contently.js`.
