exports.config = {
  name: 'integration',
  output: './output/integration',
  noGlobals: true,
  helpers: {},
  gherkin: {
    features: './tests/features/integration/*.feature',
    steps: ['./tests/steps/integration/workshop.js']
  },
  plugins: {
    allure: { enabled: true, require: 'allure-codeceptjs', resultsDir: './output/integration/allure-results' }
  }
}
