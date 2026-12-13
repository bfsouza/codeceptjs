const { inject } = require('codeceptjs')
const { I } = inject()

const elements = require('./elements').review

module.exports = {
  elements,

  expectSummary(session, seats, subtotal, discount, total) {
    I.waitForVisible(elements.section)
    const expected = { session, seats: String(seats), subtotal, discount, total }
    const fields = Object.entries(expected).map(([key, value]) => [elements[key], value])
    I.waitForFunction(items => items.every(
      ([selector, value]) => document.querySelector(selector)?.textContent === value
    ), fields, 5)
  },

  edit() {
    I.click(elements.editButton)
  },

  confirm() {
    I.click(elements.confirmButton)
  },

  expectConfirmationUnavailable() {
    I.dontSeeElement(elements.confirmButton)
  },

  expectConfirmation(session, seats, total) {
    I.waitForText(`Booking confirmed: ${session} · ${seats} seats · ${total} CAD`, 5, elements.status)
    this.expectConfirmationUnavailable()
  }
}
