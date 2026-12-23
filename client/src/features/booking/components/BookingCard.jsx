import { Link } from 'react-router-dom'
import {
  formatBookingCardDate,
  formatBookingCurrency,
  formatBookingType,
  getBookingStatusClassName,
} from '../utils/bookingUtils.js'

function BookingCard({ booking }) {
  const venue = booking.venueId && typeof booking.venueId === 'object'
    ? booking.venueId
    : null
  const date = booking.bookingDate ? new Date(booking.bookingDate) : null

  return (
    <Link className="my-booking-card-link" to={`/bookings/${booking._id}`}>
    <article className="my-booking-card">
      <div className="my-booking-card__body">
        <div className="my-booking-card__heading">
          <div>
            <h2>{venue?.name?.toUpperCase() || 'Venue details unavailable'}</h2>
            {venue?.location && <p className="my-booking-card__location">{venue.location}</p>}
          </div>
          <span className={getBookingStatusClassName(booking.status)}>{booking.status}</span>
        </div>
        <dl className="my-booking-card__details">
          <div><dt>Booking date</dt><dd>{date && !Number.isNaN(date.getTime()) ? formatBookingCardDate(date) : 'Not listed'}</dd></div>
          <div><dt>Booking type</dt><dd>{booking.bookingType ? formatBookingType(booking.bookingType) : 'Not listed'}</dd></div>
          {booking.bookingType === 'hourly' && booking.bookingTime && (
            <div><dt>Time slot</dt><dd>{booking.bookingTime}</dd></div>
          )}
          {venue?.capacity != null && (
            <div><dt>Capacity</dt><dd>{venue.capacity} guests</dd></div>
          )}
          <div><dt>Total amount</dt><dd>{typeof booking.amount === 'number' ? formatBookingCurrency(booking.amount) : 'Not listed'}</dd></div>
        </dl>
      </div>
    </article>
    </Link>
  )
}

export default BookingCard


