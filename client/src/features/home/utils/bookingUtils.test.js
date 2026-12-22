import assert from 'node:assert/strict'
import test from 'node:test'
import {
  generateTimeSlots,
  getDefaultBookingType,
  getSupportedBookingTypes,
  isDateBookable,
} from './bookingUtils.js'

test('supports daily-only, hourly-only, and mixed booking modes', () => {
  assert.deepEqual(getSupportedBookingTypes(['daily']), ['daily'])
  assert.equal(getDefaultBookingType(['daily']), 'daily')
  assert.deepEqual(getSupportedBookingTypes(['hourly']), ['hourly'])
  assert.equal(getDefaultBookingType(['hourly']), 'hourly')
  assert.deepEqual(getSupportedBookingTypes(['hourly', 'daily']), ['daily', 'hourly'])
  assert.equal(getDefaultBookingType(['hourly', 'daily']), 'daily')
})

test('only offers working weekdays and rejects past dates', () => {
  const now = new Date(2025, 0, 6, 8, 0)
  const availability = {
    workingDays: ['monday', 'wednesday'],
    openingTime: '09:00',
    closingTime: '17:00',
    slotDuration: 60,
  }

  assert.equal(isDateBookable('2025-01-06', availability, 'daily', now), true)
  assert.equal(isDateBookable('2025-01-07', availability, 'daily', now), false)
  assert.equal(isDateBookable('2025-01-05', availability, 'daily', now), false)
})

test('generates only complete slots before a partial closing interval', () => {
  const availability = {
    openingTime: '09:00',
    closingTime: '11:30',
    slotDuration: 60,
  }
  const now = new Date(2025, 0, 5, 8, 0)

  assert.deepEqual(
    generateTimeSlots(availability, '2025-01-06', now).map((slot) => slot.label),
    ['9:00 AM – 10:00 AM', '10:00 AM – 11:00 AM'],
  )
})

test('removes elapsed same-day slots and disables today with none left', () => {
  const availability = {
    workingDays: ['monday'],
    openingTime: '09:00',
    closingTime: '11:00',
    slotDuration: 60,
  }
  const now = new Date(2025, 0, 6, 10, 30)

  assert.deepEqual(
    generateTimeSlots(availability, '2025-01-06', now).map((slot) => slot.label),
    [],
  )
  assert.equal(isDateBookable('2025-01-06', availability, 'hourly', now), false)
})
