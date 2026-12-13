const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: {
      'no-restricted-modules': ['error', {
        paths: [{ name: 'node:test', message: 'Define scenarios in Gherkin and implement steps in tests/steps.' }]
      }]
    }
  },
  {
    files: ['tests/steps/**/*.js'],
    languageOptions: { globals: { After: 'readonly', Given: 'readonly', When: 'readonly', Then: 'readonly' } }
  },
  {
    files: ['tests/pages/*.js'],
    languageOptions: { globals: { window: 'readonly', document: 'readonly', innerWidth: 'readonly', axe: 'readonly' } }
  }
]
