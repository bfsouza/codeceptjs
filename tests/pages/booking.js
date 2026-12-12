const { inject } = require('codeceptjs')
const { pathToFileURL } = require('node:url')
const { I } = inject()

module.exports = {
  session: '[data-testid="group-session"]',
  seats: '[data-testid="group-seats"]',
  promo: '[data-testid="group-promo"]',

  open() {
    I.amOnPage(pathToFileURL('demo/group.html').href)
    I.waitForVisible('[data-testid="group-booking"]')
  },

  choose(session, seats) {
    I.selectOption(this.session, session)
    I.fillField(this.seats, String(seats))
  },

  applyCode(code) {
    I.fillField(this.promo, code)
  },

  review() {
    I.click('[data-testid="group-submit"]')
  },

  expectError(message) {
    I.waitForText(message, 5, '[data-testid="group-error"]')
    I.seeElement('[data-testid="group-booking"]')
    I.dontSeeElement('[data-testid="group-confirm"]')
  },

  expectSelection(session, seats, code) {
    I.waitForVisible('[data-testid="group-booking"]')
    I.seeInField(this.session, session)
    I.seeInField(this.seats, String(seats))
    I.seeInField(this.promo, code)
  }
}
