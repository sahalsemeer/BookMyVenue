import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import SiteNavbar from '../../../components/layout/SiteNavbar.jsx'
import { Spinner } from '../../../components/ui/index.js'
import api from '../../../services/api.js'
import {
  formatBookingCurrency,
  formatBookingDate,
  formatBookingDateTime,
  formatBookingType,
  getBookingStatusClassName,
} from '../utils/bookingUtils.js'

function BookingDetailsPage() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let isActive = true

    async function loadBooking() {
      setLoading(true)
      setError('')
      setNotFound(false)
      try {
        const response = await api.get(`/bookings/${bookingId}`)
        if (isActive) setBooking(response.data.booking)
      } catch (err) {
        if (isActive) {
          setNotFound(err.response?.status === 404)
          setError(err.response?.data?.message || 'Failed to load booking details.')
        }
      } finally {
        if (isActive) setLoading(false)
      }
    }

    loadBooking()
    return () => { isActive = false }
  }, [bookingId])

  const venue = booking?.venueId && typeof booking.venueId === 'object' ? booking.venueId : null
  const timeSlot = booking?.bookingTime?.split(' – ')

  return (
    <div className="app-shell">
      <SiteNavbar />
      <main className="content-container booking-details-main">
        {loading && <div className="status-panel"><Spinner label="Loading booking details" /><p>Loading booking details…</p></div>}
        {!loading && error && (
          <div className="status-panel status-panel--error" role="alert">
            <h1>{notFound ? 'Booking not found' : 'Unable to load booking'}</h1>
            <p>{error}</p>
          </div>
        )}
        {!loading && !error && booking && (
          <article className="booking-details">
            <header className="booking-details__heading">
              <div>
                <p className="eyebrow">Booking details</p>
                <h1>{venue?.name || 'Your booking'}</h1>
              </div>
              <span className={getBookingStatusClassName(booking.status)}>{booking.status}</span>
            </header>

            {venue && (
              <section className="booking-details__section">
                <h2>Venue</h2>
                {venue.photos?.[0] && <img className="booking-details__image" src={venue.photos[0]} alt={venue.name} />}
                <dl className="booking-details__grid">
                  {venue.name && <div><dt>Venue name</dt><dd>{venue.name}</dd></div>}
                  {venue.location && <div><dt>Location</dt><dd>{venue.location}</dd></div>}
                  {venue.city && <div><dt>City</dt><dd>{venue.city}</dd></div>}
                  {venue.state && <div><dt>State</dt><dd>{venue.state}</dd></div>}
                  {venue.capacity != null && <div><dt>Capacity</dt><dd>{venue.capacity} guests</dd></div>}
                </dl>
              </section>
            )}

            <section className="booking-details__section">
              <h2>Booking</h2>
              <dl className="booking-details__grid">
                <div><dt>Booking ID</dt><dd>{booking._id}</dd></div>
                {booking.bookingDate && <div><dt>Booking date</dt><dd>{formatBookingDate(new Date(booking.bookingDate))}</dd></div>}
                {booking.bookingType && <div><dt>Booking type</dt><dd>{formatBookingType(booking.bookingType)}</dd></div>}
                {booking.bookingType === 'hourly' && timeSlot?.[0] && <div><dt>Start time</dt><dd>{timeSlot[0]}</dd></div>}
                {booking.bookingType === 'hourly' && timeSlot?.[1] && <div><dt>End time</dt><dd>{timeSlot[1]}</dd></div>}
                {booking.createdAt && <div><dt>Booked on</dt><dd>{formatBookingDateTime(new Date(booking.createdAt))}</dd></div>}
              </dl>
            </section>

            <section className="booking-details__section">
              <h2>Payment</h2>
              <dl className="booking-details__grid">
                {booking.amount != null && <div><dt>Total amount</dt><dd>{formatBookingCurrency(booking.amount)}</dd></div>}
                {booking.advanceAmount != null && <div><dt>Advance amount</dt><dd>{formatBookingCurrency(booking.advanceAmount)}</dd></div>}
                {booking.amount != null && booking.advanceAmount != null && <div><dt>Remaining amount</dt><dd>{formatBookingCurrency(booking.amount - booking.advanceAmount)}</dd></div>}
                {booking.paymentId && <div><dt>Payment ID</dt><dd>{booking.paymentId}</dd></div>}
              </dl>
            </section>

            {booking.status === 'cancelled' && (
              <section className="booking-details__section">
                <h2>Cancellation</h2>
                <dl className="booking-details__grid">
                  {booking.cancelReason && <div><dt>Reason</dt><dd>{booking.cancelReason}</dd></div>}
                  {booking.cancelledBy && <div><dt>Cancelled by</dt><dd>{booking.cancelledBy}</dd></div>}
                  {booking.cancelledAt && <div><dt>Cancelled on</dt><dd>{formatBookingDateTime(new Date(booking.cancelledAt))}</dd></div>}
                </dl>
              </section>
            )}

            {booking.status === 'confirmed' && <button className="booking-details__cancel" type="button" disabled>Cancel Booking</button>}
          </article>
        )}
      </main>
    </div>
  )
}

export default BookingDetailsPage
