const browser = process.env.BROWSER || 'chromium'
exports.config = {
  tests: './tests/*_test.js',
  gherkin: {
    features: './tests/features/*.feature',
    steps: ['./tests/steps/group.js']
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
    screenshot: { enabled: true, on: 'fail' },
    progress: { enabled: !!process.env.CI, require: './tests/progress.js' }
  },
  name: 'codeceptjs'
}
