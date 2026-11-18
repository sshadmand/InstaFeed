import { defineConfig } from "vite";

// Builds the embeddable browser SDK (published to npm and served at /sdk/instafeed.es.js).
// The InstaFeed website and API are a Next.js app; see next.config.ts.
export default defineConfig({
  build: {
    copyPublicDir: false,
    lib: {
      entry: "src/index.ts",
      name: "FeedbackFab",
      formats: ["es", "umd"],
      fileName: (format) => format === "umd" ? "feedback-fab.umd.cjs" : "feedback-fab.es.js",
    },
    outDir: "dist-sdk",
    emptyOutDir: true,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
