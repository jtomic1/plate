import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Nest's DI needs decorator metadata. Vite's Oxc transform no longer reads
  // these flags from tsconfig, so they're set here explicitly.
  oxc: { decorator: { legacy: true, emitDecoratorMetadata: true } },
  test: {
    include: ['src/**/*.spec.ts'],
  },
});
