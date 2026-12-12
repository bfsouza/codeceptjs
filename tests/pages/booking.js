const { inject } = require('codeceptjs')
const { pathToFileURL } = require('node:url')
const { I } = inject()

const elements = {
  section: '[data-test-id="sec-group-booking"]',
  form: '[data-test-id="frm-group-form"]',
  session: '[data-test-id="sel-group-session"]',
  capacity: '[data-test-id="txt-group-capacity"]',
  seats: '[data-test-id="inp-group-seats"]',
  promo: '[data-test-id="inp-group-promo"]',
  reviewButton: '[data-test-id="btn-group-submit"]',
  error: '[data-test-id="msg-group-error"]'
}

module.exports = {
  elements,

  open() {
    I.amOnPage(pathToFileURL('demo/group.html').href)
    I.waitForVisible(elements.section)
  },

  choose(session, seats) {
    I.selectOption(elements.session, session)
    I.fillField(elements.seats, String(seats))
  },

  applyCode(code) {
    I.fillField(elements.promo, code)
  },

  review() {
    I.click(elements.reviewButton)
  },

  expectError(message) {
    I.waitForText(message, 5, elements.error)
    I.seeElement(elements.section)
  },

  expectSelection(session, seats, code) {
    I.waitForVisible(elements.section)
    I.seeInField(elements.session, session)
    I.seeInField(elements.seats, String(seats))
    I.seeInField(elements.promo, code)
  }
}
