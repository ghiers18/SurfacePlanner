import globals from "globals";
import eslint from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";
import { fixupPluginRules } from "@eslint/compat";
import importPlugin from "eslint-plugin-import";

export default defineConfig({
  extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
  files: ["**/*.{ts,tsx}"],
  languageOptions: {
    ecmaVersion: 2020,
    globals: globals.browser,
  },
  plugins: {
    "react-hooks": fixupPluginRules(reactHooks),
    "react-refresh": reactRefresh,
    import: importPlugin,
  },
  rules: {
    ...reactHooks.configs.recommended.rules,
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-empty-object-type": "off",
    "react-hooks/rules-of-hooks": "warn",
    "react-hooks/exhaustive-deps": "off",
    "react-refresh/only-export-components": "off",
    "react-hooks/set-state-in-effect": "off",
    "no-useless-escape": "warn",
    "import/order": [
      "warn",
      {
        groups: ["builtin", "external", "internal", ["parent", "sibling"], "index", "object", "type"],
        "newlines-between": "always",
        alphabetize: {
          order: "asc",
          caseInsensitive: true,
        },
        pathGroups: [
          {
            pattern: "{react,react-dom/**,react-router-dom}",
            group: "external",
            position: "before",
          },
          {
            pattern: "{src/constants/**,src/api/**}",
            group: "internal",
            position: "before",
          },
          {
            pattern: "src/components/**",
            group: "internal",
            position: "after",
          },
          {
            pattern: "{src/styles/**,src/theme/**}",
            group: "internal",
            position: "after",
          },
        ],
        pathGroupsExcludedImportTypes: ["react"],
      },
    ],
  },
  settings: {
    "import/resolver": {
      node: {
        extensions: [".ts", ".tsx"],
      },
    },
  },
});
