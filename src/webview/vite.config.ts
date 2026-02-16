import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import sourcemaps from "rollup-plugin-sourcemaps2";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ["q1ve-common-ui"], // https://vite.dev/guide/dep-pre-bundling.html#monorepos-and-linked-dependencies
  },
  build: {
    sourcemap: "inline",
    minify: false,
    commonjsOptions: {
      include: [/q1ve-common-ui/, /node_modules/], // https://vite.dev/guide/dep-pre-bundling.html#monorepos-and-linked-dependencies
    },
    rollupOptions: {
      input: "src/index.tsx",
      output: {
        entryFileNames: `assets/[name].js`,
        chunkFileNames: `assets/[name].js`,
        assetFileNames: `assets/[name].[ext]`,
      },
      plugins: [sourcemaps()],
    },
  },
});
