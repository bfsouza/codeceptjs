const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { inject } = require('codeceptjs')
const { I } = inject()

const elements = {
  form: '[data-test-id="frm-signup-form"]',
  email: '[data-test-id="inp-signup-email"]',
  consent: '[data-test-id="chk-analytics-consent"]',
  reserveButton: '[data-test-id="btn-reserve-seat"]',
  status: '[data-test-id="msg-signup-status"]',
  groupLink: '[data-test-id="lnk-group-link"]'
}

module.exports = {
  elements,

  open(campaign) {
    const url = pathToFileURL('demo/index.html')
    url.searchParams.set('utm_campaign', campaign)
    I.amOnPage(url.href)
  },

  reserveSeat(email, { consent = false } = {}) {
    I.fillField(elements.email, email)
    if (consent) I.checkOption(elements.consent)
    I.click(elements.reserveButton)
  },

  expectConfirmation() {
    I.waitForText('Your seat is reserved.', 5, elements.status)
    I.waitForInvisible(elements.form)
  },

  expectInvalidEmail() {
    I.seeElement(elements.email + ':invalid')
    I.dontSee('Your seat is reserved.')
  },

  async expectAnalytics(expected) {
    assert.deepEqual(await I.executeScript(() => window.dataLayer), expected)
  },

  expectMobileLayout(width, height) {
    I.usePlaywrightTo('measure the reservation button', async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready.then(() => true))
      const button = await page.locator(elements.reserveButton).boundingBox()
      assert.ok(button && button.x >= 0 && button.x + button.width <= width)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    })
  },

  expectAccessible() {
    I.usePlaywrightTo('run axe-core', async ({ page }) => {
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
      const issues = await page.evaluate(async () => (await axe.run()).violations.map(
        rule => [rule.id, rule.nodes.map(node => node.target)]
      ))
      assert.deepEqual(issues, [])
    })
  }
}
