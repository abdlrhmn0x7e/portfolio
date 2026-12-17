import js from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import ts from "typescript-eslint";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig(
  { ignores: [".svelte-kit/**", ".vercel/**", "build/**"] },
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  {
    files: ["**/*.svelte"],
    // The portfolio runs at the domain root and uses root-relative and external links.
    rules: {
      "svelte/no-navigation-without-resolve": ["error", { ignoreLinks: true }],
    },
    languageOptions: {
      parserOptions: { parser: ts.parser, extraFileExtensions: [".svelte"] },
    },
  },
);
