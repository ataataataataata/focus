import { defineConfig } from 'vitest/config';

// Each workspace package is a Vitest project (replaces the old vitest.workspace file).
export default defineConfig({
  test: { projects: ['packages/*', 'apps/*'] },
});
