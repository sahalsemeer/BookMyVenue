import assert from 'node:assert/strict'
import test from 'node:test'
import getDisplayPrice from './getDisplayPrice.js'

test('shows the daily price for a daily-only venue', () => {
  assert.equal(
    getDisplayPrice({ bookingTypes: ['daily'], pricePerDay: 20000 }),
    '₹20,000 / day',
  )
})

test('shows the hourly price for an hourly-only venue', () => {
  assert.equal(
    getDisplayPrice({ bookingTypes: ['hourly'], pricePerHour: 1500 }),
    '₹1,500 / hour',
  )
})

test('prioritizes daily pricing when both booking types are supported', () => {
  assert.equal(
    getDisplayPrice({ bookingTypes: ['hourly', 'daily'], pricePerDay: 20000, pricePerHour: 1500 }),
    '₹20,000 / day',
  )
  assert.equal(
    getDisplayPrice({ bookingTypes: ['daily', 'hourly'], pricePerDay: 20000, pricePerHour: 1500 }),
    '₹20,000 / day',
  )
})

test('reports when the venue has no supported booking type', () => {
  assert.equal(getDisplayPrice({ bookingTypes: [] }), 'Pricing unavailable')
})
