import { fixupConfigRules } from '@eslint/compat';
import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import prettier from 'eslint-plugin-prettier';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Base ESLint configuration for all React Native packages.
 * Extends @react-native and prettier configs with common rules.
 * 
 * @param {string} baseDirectory - The directory where the config is being used
 * @param {string[]} additionalIgnores - Additional ignore patterns specific to the package
 * @returns {import('eslint').Linter.FlatConfig[]}
 */
export function createBaseConfig(baseDirectory, additionalIgnores = []) {
  const compat = new FlatCompat({
    baseDirectory,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all,
  });

  return defineConfig([
    {
      extends: fixupConfigRules(compat.extends('@react-native', 'prettier')),
      plugins: { prettier },
      languageOptions: {
        globals: {
          ...globals.node,
        },
      },
      rules: {
        'react/react-in-jsx-scope': 'off',
        'react-native/no-inline-styles': 'off',
        'prettier/prettier': 'error',
      },
    },
    {
      ignores: ['node_modules/', 'dist/', 'lib/', ...additionalIgnores],
    },
  ]);
}

/**
 * Default export for simple usage without customization
 */
export default function createDefaultConfig(baseDirectory) {
  return createBaseConfig(baseDirectory);
}
