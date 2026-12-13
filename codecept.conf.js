const browser = process.env.BROWSER || 'chromium'
exports.config = {
  gherkin: {
    features: './tests/features/e2e/*.feature',
    steps: ['./tests/steps/e2e/group.js', './tests/steps/e2e/campaign.js']
  },
  include: {
    campaignPage: './tests/pages/campaign.js',
    bookingPage: './tests/pages/booking.js',
    reviewPage: './tests/pages/review.js'
  },
  output: process.env.CODECEPT_OUTPUT || './output',
  helpers: {
    Playwright: {
      browser,
      channel: process.env.CHANNEL || (!process.env.CI && browser === 'chromium' ? 'chrome' : undefined),
      show: !process.env.CI && process.env.SHOW !== '0',
      restart: 'context',
      trace: !!process.env.CI || process.env.TRACE === '1',
      keepTraceForPassedTests: false,
      waitForTimeout: 5000
    }
  },
  noGlobals: true,
  plugins: {
    allure: { enabled: true, require: 'allure-codeceptjs', resultsDir: (process.env.CODECEPT_OUTPUT || './output') + '/allure-results' },
    screenshot: { enabled: true, on: 'fail' },
    progress: { enabled: !!process.env.CI, require: './tests/progress.js' }
  },
  name: 'codeceptjs'
}
