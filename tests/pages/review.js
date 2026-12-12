const { inject } = require('codeceptjs')
const { I } = inject()

module.exports = {
  expectSummary(session, seats, subtotal, discount, total) {
    I.waitForVisible('[data-testid="group-review"]')
    const fields = { selected: session, quantity: String(seats), subtotal, discount, total }
    I.usePlaywrightTo('verify the complete booking summary', async ({ page }) => {
      await page.waitForFunction(expected => Object.entries(expected).every(
        ([id, value]) => document.querySelector(`[data-testid="group-${id}"]`)?.textContent === value
      ), fields, { timeout: 5000 })
    })
  },

  edit() {
    I.click('[data-testid="group-edit"]')
  },

  confirm() {
    I.click('[data-testid="group-confirm"]')
  },

  expectConfirmation(session, seats, total) {
    I.waitForText(`Booking confirmed: ${session} · ${seats} seats · ${total} CAD`, 5, '[data-testid="group-status"]')
    I.dontSeeElement('[data-testid="group-confirm"]')
  }
}
