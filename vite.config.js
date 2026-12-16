// Keep the dynamic app import in the single script packed by standalone.js.
export default {
  build: { rollupOptions: { output: { inlineDynamicImports: true } } },
}
