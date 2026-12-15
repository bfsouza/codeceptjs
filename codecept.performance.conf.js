exports.config = {
  name: 'performance',
  output: './output/performance',
  noGlobals: true,
  helpers: {},
  mocha: { timeout: 300000 },
  gherkin: {
    features: './tests/features/performance/*.feature',
    steps: ['./tests/steps/performance/lighthouse.js']
  }
}
