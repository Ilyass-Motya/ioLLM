import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['**/*.test.ts'],
    exclude: ['node_modules/**', 'dist/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['**/*.ts'],
      exclude: [
        '**/*.test.ts',
        '**/*.spec.ts',
        'node_modules/**',
        'dist/**'
      ]
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, '../../'),
      '@iollm/core': resolve(__dirname, '../../packages/core/src'),
      '@iollm/types': resolve(__dirname, '../../packages/types/src'),
      '@iollm/ui': resolve(__dirname, '../../packages/ui/components'),
      '@iollm/utils': resolve(__dirname, '../../packages/utils/src'),
      '@iollm/sdk': resolve(__dirname, '../../packages/sdk/typescript/src')
    }
  }
});
