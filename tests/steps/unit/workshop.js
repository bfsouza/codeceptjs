const assert = require('node:assert/strict')
const workshop = require('../../../demo/workshop')
let result

When('I check {int} seats against a limit of {int}', (seats, limit) => {
  result = workshop.capacityError(seats, limit)
})
Then('the capacity message is {string}', message => assert.equal(result, message))

When('I look up promotion {string}', code => {
  result = workshop.promotion(code)
})
Then('the promotion rate is {string}', rate => assert.equal(result, rate === 'invalid' ? null : Number(rate)))

When('I price {int} seats at {int} cents with {int} percent off', (seats, cents, rate) => {
  result = workshop.price(seats, cents, rate)
})
Then('the amounts in cents are {int} before discount, {int} saved and {int} due', (subtotal, discount, total) => {
  assert.deepEqual(result, { subtotal, discount, total })
})

When('analytics consent is {string} for query {string}', (consent, query) => {
  result = workshop.conversion(consent === 'yes', query)
})
Then('the conversion campaign is {string}', expected => {
  assert.deepEqual(result, expected === 'no event' ? null : {
    event: 'workshop_signup', campaign: expected === 'absent' ? null : expected
  })
})
