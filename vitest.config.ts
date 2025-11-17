import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'dist/', 'drizzle/'],
    },
    testTimeout: 30000,
    // Run tests sequentially to avoid database race conditions
    fileParallelism: false,
  },
});
