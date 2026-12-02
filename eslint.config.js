import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
    // 1. Ignore build output and cached files globally
    {
        ignores: ["dist", "node_modules", ".vite", "docs"],
    },

    // 2. Base JS & TypeScript recommended presets
    js.configs.recommended,
    ...tseslint.configs.recommended,

    // 3. React + Vite rules & browser globals
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            ecmaVersion: "latest",
            globals: globals.browser,
        },
        plugins: {
            "react-hooks": reactHooks,
            "react-refresh": reactRefresh,
        },
        rules: {
            // React Hooks rules (vital for state/effect correctness)
            ...reactHooks.configs.recommended.rules,

            // Vite Fast Refresh: warns if components export non-components
            // (which breaks HMR and forces full page reloads)
            "react-refresh/only-export-components": [
                "warn",
                { allowConstantExport: true },
            ],

            // TypeScript clean-code rules
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                },
            ],
            "@typescript-eslint/consistent-type-imports": [
                "warn",
                { prefer: "type-imports", fixStyle: "inline-type-imports" },
            ],

            // General best practices
            "no-console": ["warn", { allow: ["warn", "error"] }],
            "prefer-const": "error",
            "no-var": "error",
        },
    },

    // 4. Prettier must always be placed last to disable conflicting rules
    eslintConfigPrettier,
);