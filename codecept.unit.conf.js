exports.config = {
  name: 'unit',
  output: './output/unit',
  noGlobals: true,
  helpers: {},
  gherkin: {
    features: './tests/features/unit/*.feature',
    steps: ['./tests/steps/unit/workshop.js']
  },
  plugins: {
    allure: { enabled: true, require: 'allure-codeceptjs', resultsDir: './output/unit/allure-results' }
  }
}
