const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const bookingDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const bookingCardDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const bookingDateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatBookingCurrency(amount) {
  return currencyFormatter.format(amount)
}

export function formatBookingDate(date) {
  return bookingDateFormatter.format(date)
}

export function formatBookingCardDate(date) {
  return bookingCardDateFormatter.format(date)
}

export function formatBookingDateTime(date) {
  return bookingDateTimeFormatter.format(date)
}

export function formatBookingType(bookingType) {
  return bookingType[0].toUpperCase() + bookingType.slice(1)
}

export function getBookingStatusClassName(status) {
  return `booking-status booking-status--${status}`
}
