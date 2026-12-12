const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node }
  },
  {
    files: ['tests/*_test.js'],
    languageOptions: { globals: { Feature: 'readonly', Scenario: 'readonly', Before: 'readonly' } }
  },
  {
    files: ['tests/steps/*.js'],
    languageOptions: { globals: { Given: 'readonly', When: 'readonly', Then: 'readonly' } }
  },
  {
    files: ['tests/pages/*.js'],
    languageOptions: { globals: { window: 'readonly', document: 'readonly', innerWidth: 'readonly', axe: 'readonly' } }
  }
]
