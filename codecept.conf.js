const browser = process.env.BROWSER || 'chromium'
exports.config = {
  tests: './tests/*_test.js',
  output: './output',
  helpers: {
    Playwright: {
      browser,
      channel: process.env.CHANNEL || (!process.env.CI && browser === 'chromium' ? 'chrome' : undefined),
      show: !process.env.CI && process.env.SHOW !== '0',
      restart: 'context',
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
