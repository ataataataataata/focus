import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist', '**/.output', '**/.wxt', '**/node_modules', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    files: ['apps/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
  },
  {
    // K31: data access goes through the Storage interface; only DexieStorage may import Dexie.
    files: ['apps/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/storage/DexieStorage.ts', 'apps/web/src/storage/DexieStorage.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [{ name: 'dexie', message: 'Use the Storage interface (K31).' }] },
      ],
    },
  },
  {
    // core is pure TypeScript: no DOM, no browser APIs (see CLAUDE.md)
    files: ['packages/core/**/*.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'localStorage',
        'sessionStorage',
        'indexedDB',
        'chrome',
        'browser',
        'BroadcastChannel',
      ],
    },
  },
);
