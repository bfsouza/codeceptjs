exports.config = {
  name: 'traceability',
  output: './output/quality-tests',
  noGlobals: true,
  helpers: {},
  gherkin: {
    features: './tests/features/quality/*.feature',
    steps: ['./tests/steps/quality/traceability.js']
  }
}
