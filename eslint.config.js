import js from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import ts from "typescript-eslint";

export default [
  {
    ignores: ["build/", ".svelte-kit/", "test-results/", "playwright-report/"],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs["flat/recommended"],
  {
    files: ["**/*.svelte"],
    rules: { "no-undef": "off" },
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  {
    files: ["**/*.svelte.ts"],
    languageOptions: { parser: ts.parser, globals: { $state: "readonly" } },
  },
];
