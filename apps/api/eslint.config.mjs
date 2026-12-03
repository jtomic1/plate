import { node } from '@plate/eslint-config/node';
import { defineConfig } from 'eslint/config';

export default defineConfig(node({ tsconfigRootDir: import.meta.dirname }), {
  files: ['**/*.ts'],
  rules: {
    // Nest modules are empty classes that only carry a decorator.
    '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
  },
});
