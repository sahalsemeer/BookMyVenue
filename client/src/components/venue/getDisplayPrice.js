const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function getDisplayPrice(venue) {
  if (venue.bookingTypes?.includes('daily')) {
    return `${inrFormatter.format(venue.pricePerDay)} / day`
  }

  if (venue.bookingTypes?.includes('hourly')) {
    return `${inrFormatter.format(venue.pricePerHour)} / hour`
  }

  return 'Pricing unavailable'
}

export default getDisplayPrice
