const assert = require('node:assert/strict')
const localForm = require('../../pages/localForm')
let page

After(() => {
  page?.window.close()
  page = undefined
})

When('the booking form submits {int} seats for {string} with {string}', (seats, session, code) => {
  page = localForm('group')
  const form = page.fields('booking')
  form.session.value = session
  form.seats.value = String(seats)
  form.promo.value = code
  form.reviewButton.click()
})
Then('the review total is {string} and the booking error is {string}', (total, error) => {
  const review = page.fields('review')
  assert.equal(review.section.hidden, Boolean(error))
  assert.equal(review.total.textContent, total)
  assert.equal(page.fields('booking').error.textContent, error)
})

When('the signup form submits {string} twice with consent {string}', (email, consent) => {
  page = localForm('index')
  const form = page.fields('campaign')
  form.email.value = email
  form.consent.checked = consent === 'yes'
  form.reserveButton.click()
  form.reserveButton.click()
})
Then('the registration is {string} with {int} attributed events', (status, count) => {
  const form = page.fields('campaign')
  assert.equal(form.form.hidden, status === 'reserved')
  assert.equal(form.status.textContent, status === 'reserved' ? 'Your seat is reserved.' : '')
  assert.deepEqual(structuredClone(page.window.dataLayer), count ? [{ event: 'workshop_signup', campaign: 'winter' }] : [])
})
