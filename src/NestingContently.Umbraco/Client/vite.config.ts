import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/nesting-contently.ts',
      formats: ['es'],
      fileName: () => 'nesting-contently.js',
    },
    // RCL: output to wwwroot/ — StaticWebAssetBasePath in the csproj maps
    // this to /App_Plugins/NestingContently/ at runtime.
    outDir: '../wwwroot',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      // Do not bundle @umbraco-cms packages — they are provided by the backoffice at runtime
      external: [/^@umbraco/],
    },
  },
});
