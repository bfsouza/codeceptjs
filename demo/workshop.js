function capacityError(seats, limit) {
  if (!Number.isInteger(seats) || seats < 1) return 'Choose a positive number of seats.'
  return seats > limit ? 'Only ' + limit + ' seats available.' : ''
}

function promotion(code) {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return 0
  return normalized === 'LEARN20' ? 20 : null
}

function price(seats, cents, percent) {
  const subtotal = seats * cents
  const discount = Math.round(subtotal * percent / 100)
  return { subtotal, discount, total: subtotal - discount }
}

function quote(seats, option, code) {
  const error = capacityError(seats, Number(option.capacity))
  if (error) return { error }
  const percent = promotion(code)
  if (percent === null) return { error: 'Invalid promo code.' }
  return price(seats, Number(option.price), percent)
}

function conversion(consent, search) {
  if (!consent) return null
  return { event: 'workshop_signup', campaign: new URLSearchParams(search).get('utm_campaign') }
}

const workshop = { capacityError, promotion, price, quote, conversion }
if (typeof module !== 'undefined') module.exports = workshop
