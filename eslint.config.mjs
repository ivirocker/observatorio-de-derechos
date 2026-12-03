import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['dist/**', 'local/**', 'playwright-report/**', 'test-results/**', '.agents/**'] },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['**/automation', '**/automation/**', 'node:*'], message: 'El frontend solo consume contratos compartidos y JSON estático.' }],
      }],
    },
  },
];
