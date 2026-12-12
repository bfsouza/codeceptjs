const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const campaign = pathToFileURL('demo/index.html')
campaign.searchParams.set('utm_campaign', 'winter')

Feature('Workshop campaign')

Before(({ I }) => {
  I.amOnPage(campaign.href)
})

function checkAnalytics(I, expected) {
  I.usePlaywrightTo('verify the complete event list', async ({ page }) => {
    assert.deepEqual(await page.evaluate(() => window.dataLayer), expected)
  })
}

Scenario('Registration works without analytics consent @smoke', ({ I }) => {
  I.fillField('#email', 'visitor@example.test')
  I.click('Reserve my seat')
  I.waitForText('Your seat is reserved.', 5, '[role=status]')
  checkAnalytics(I, [])
})

Scenario('Opt-in records one attributed conversion without email @smoke', ({ I }) => {
  I.fillField('#email', 'visitor@example.test')
  I.checkOption('#consent')
  I.click('Reserve my seat')
  I.waitForInvisible('form')
  checkAnalytics(I, [{ event: 'workshop_signup', campaign: 'winter' }])
})

Scenario('Invalid email blocks registration and conversion @smoke', ({ I }) => {
  I.fillField('#email', 'invalid')
  I.checkOption('#consent')
  I.click('Reserve my seat')
  I.seeElement('#email:invalid')
  I.dontSee('Your seat is reserved.')
  checkAnalytics(I, [])
})

Scenario('Mobile layout keeps the CTA inside the viewport', ({ I }) => {
  I.usePlaywrightTo('measure at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const button = await page.getByRole('button').boundingBox()
    assert.ok(button && button.x >= 0 && button.x + button.width <= 375)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  })
})

Scenario('Landing page passes automated accessibility checks', ({ I }) => {
  I.usePlaywrightTo('run axe-core', async ({ page }) => {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    const issues = await page.evaluate(async () => (await axe.run()).violations.map(
      rule => [rule.id, rule.nodes.map(node => node.target)]
    ))
    assert.deepEqual(issues, [])
  })
})
