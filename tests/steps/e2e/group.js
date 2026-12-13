const { inject } = require('codeceptjs')
const { bookingPage, reviewPage } = inject()

Given('I open group bookings', () => bookingPage.open())
When('I choose {int} seat(s) for {string}', (seats, session) => bookingPage.choose(session, seats))
When('I enter promo code {string}', code => bookingPage.applyCode(code))
When('I request a review', () => bookingPage.review())
When('I edit the booking', () => reviewPage.edit())
When('I confirm the booking', () => reviewPage.confirm())

Then('the booking is blocked with {string}', message => {
  bookingPage.expectError(message)
  reviewPage.expectConfirmationUnavailable()
})
Then('the form retains {int} seats for {string} and code {string}', (seats, session, code) =>
  bookingPage.expectSelection(session, seats, code))
Then('the review shows {string} for {int} seat(s) with subtotal {string}, discount {string} and total {string}',
  (session, seats, subtotal, discount, total) =>
    reviewPage.expectSummary(session, seats, subtotal, discount, total))
Then('my confirmation shows {string} for {int} seats at {string}', (session, seats, total) =>
  reviewPage.expectConfirmation(session, seats, total))
