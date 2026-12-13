const { inject } = require('codeceptjs')
const { campaignPage } = inject()

Given('I open the {string} workshop campaign', campaign => campaignPage.open(campaign))

When('I reserve a seat using {string} without analytics consent', email =>
  campaignPage.reserveSeat(email))
When('I reserve a seat using {string} with analytics consent', email =>
  campaignPage.reserveSeat(email, { consent: true }))

Then('my seat is reserved', () => campaignPage.expectConfirmation())
Then('the email is invalid and the reservation is not confirmed', () => campaignPage.expectInvalidEmail())
Then('no analytics events are recorded', () => campaignPage.expectAnalytics([]))
Then('exactly one signup is attributed to {string} without personal data', campaign =>
  campaignPage.expectAnalytics([{ event: 'workshop_signup', campaign }]))
Then('the reservation button fits without horizontal scrolling at {int} by {int} pixels', (width, height) =>
  campaignPage.expectMobileLayout(width, height))
Then('the campaign has no automated accessibility violations', () => campaignPage.expectAccessible())
