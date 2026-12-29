import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/dist/',
      '**/.astro/',
      'scripts/_*',
      'aset-merek/kemasan-3d/',
      // Kode bawaan shadcn, diperbarui lewat CLI-nya.
      'apps/admin/src/components/ui/',
      'backend/',
      '.playwright-mcp/',
    ],
  },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-warning-comments': ['error', { terms: ['todo', 'fixme'] }],
    },
  },
  {
    // Halaman tidak boleh mengenal penyedia database, supaya penyedianya bisa diganti.
    files: ['apps/admin/src/{fitur,components}/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: ['@supabase/supabase-js', '@/lib/supabase'] }],
    },
  },
  {
    files: ['apps/admin/src/**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
    plugins: { ...jsxA11y.flatConfigs.recommended.plugins, 'react-hooks': hooks },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      ...hooks.configs.recommended.rules,
      // Wadah yang bisa digulir harus bisa difokus supaya terbaca lewat keyboard.
      'jsx-a11y/no-noninteractive-tabindex': ['error', { roles: ['region'], tags: [] }],
    },
  },
);
