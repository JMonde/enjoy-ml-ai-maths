import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    // Run once, not in watch mode
    watch: false,
    include: ['src/**/*.test.ts'],
    // Don't fail if no test files found
    passWithNoTests: true,
  },
})
