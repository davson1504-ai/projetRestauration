import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', 'node_modules_old_backup/**', 'uploads/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]
    }
  }
];
