import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^react\/jsx-runtime$/,
        replacement: "preact/jsx-runtime",
      },
      {
        find: /^react\/jsx-dev-runtime$/,
        replacement: "preact/jsx-dev-runtime",
      },
      {
        find: /^react-dom\/client$/,
        replacement: "preact/compat/client",
      },
      {
        find: /^react-dom$/,
        replacement: "preact/compat",
      },
      {
        find: /^react$/,
        replacement: "preact/compat",
      },
    ],
  },
});
