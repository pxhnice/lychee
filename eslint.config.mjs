import { defineConfig } from 'eslint/config'
import tsEslint from 'typescript-eslint'
import eslintPluginVue from 'eslint-plugin-vue'
import vueEslintParser from 'vue-eslint-parser'

export default defineConfig([
  {
    files: ['**/*.js', '**/*.ts', '**/*.tsx'],
    extends: [tsEslint.configs.base],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
    },
  },
  {
    files: ['*.js'],
    rules: {
      'no-unused-vars': ['error', { vars: 'all', args: 'none' }],
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueEslintParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        parser: {
          ts: tsEslint.parser,
          js: 'espree',
          '<template>': 'espree',
        },
      },
    },
    plugins: {
      vue: eslintPluginVue,
    },
    rules: {
      ...eslintPluginVue.configs['flat/recommended'].rules,
      ...eslintPluginVue.configs['flat/strongly-recommended'].rules,
      'vue/no-unused-components': 'warn',
      'vue/no-unused-vars': 'error',
    },
  },
  {
    files: ['*.d.ts'],
    rules: {
      'import-x/no-duplicates': 'off',
    },
  },
  {
    files: ['eslint.config.js', 'commitlint.config.js', 'scripts/*.js'],
    rules: {
      'no-console': 'off',
    },
  },
  { ignores: ['**/dist/'] },
])
