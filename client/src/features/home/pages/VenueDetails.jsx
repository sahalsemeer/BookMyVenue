import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import BookingPanel from '../../../components/booking/BookingPanel.jsx'
import VenueGallery from '../../../components/venue/VenueGallery.jsx'
import SiteNavbar from '../../../components/layout/SiteNavbar.jsx'
import { Button, Spinner } from '../../../components/ui/index.js'
import api from '../../../services/api.js'
import { formatTime, getSupportedBookingTypes, parseTimeToMinutes } from '../utils/bookingUtils.js'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const weekdayLabels = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

function VenueDetailsPage() {
  const { id: venueId } = useParams()
  const [requestVersion, setRequestVersion] = useState(0)
  const [request, setRequest] = useState({
    venueId: '',
    requestVersion: -1,
    kind: 'loading',
    venue: null,
    error: '',
  })

  useEffect(() => {
    let isActive = true

    async function loadVenue() {
      try {
        const response = await api.get(`/venues/${venueId}`)
        const payload = response.data
        const venue = Object.hasOwn(payload || {}, 'venue')
          ? payload.venue
          : payload?.data?.venue ?? payload

        if (!venue || typeof venue !== 'object' || Array.isArray(venue)) {
          if (isActive) {
            setRequest({ venueId, requestVersion, kind: 'not-found', venue: null, error: '' })
          }
          return
        }

        if (isActive) {
          setRequest({ venueId, requestVersion, kind: 'success', venue, error: '' })
        }
      } catch (error) {
        if (!isActive) return

        const isNotFound = error.response?.status === 404
        setRequest({
          venueId,
          requestVersion,
          kind: isNotFound ? 'not-found' : 'error',
          venue: null,
          error: isNotFound
            ? 'This venue could not be found.'
            : error.response?.data?.message || 'We could not load this venue. Please try again.',
        })
      }
    }

    loadVenue()
    return () => { isActive = false }
  }, [venueId, requestVersion])

  const isLoading = request.venueId !== venueId
    || request.requestVersion !== requestVersion
    || request.kind === 'loading'

  function retryRequest() {
    setRequestVersion((version) => version + 1)
  }

  const venue = request.venue

  return (
    <div className="app-shell">
      <SiteNavbar />
      <main className="content-container venue-details-main">
        {isLoading && (
          <div className="status-panel">
            <Spinner label="Loading venue details" />
            <p>Loading venue details…</p>
          </div>
        )}

        {!isLoading && request.kind === 'not-found' && (
          <div className="status-panel status-panel--error" role="alert">
            <h1>Venue not found</h1>
            <p>{request.error || 'This venue may have been removed or the link may be incorrect.'}</p>
            <Button onClick={retryRequest} type="button">Try again</Button>
          </div>
        )}

        {!isLoading && request.kind === 'error' && (
          <div className="status-panel status-panel--error" role="alert">
            <h1>Unable to load venue</h1>
            <p>{request.error}</p>
            <Button onClick={retryRequest} type="button">Try again</Button>
          </div>
        )}

        {!isLoading && request.kind === 'success' && venue && (
          <>
            <VenueGallery photos={venue.photos} venueName={venue.name || 'Venue'} />

            <section className="venue-details" aria-labelledby="venue-title">
              <div className="venue-details__intro">
                <h1 id="venue-title">{venue.name}</h1>
              </div>

              {venue.description && <p className="venue-details__description">{venue.description}</p>}
              <p className="venue-details__location">
                {[venue.location, venue.state].filter(Boolean).join(', ')}
              </p>

              <div className="venue-facts">
                {Number(venue.capacity) > 0 && (
                  <div className="venue-fact">
                    <span>Capacity</span>
                    <strong>Up to {new Intl.NumberFormat('en-IN').format(venue.capacity)} guests</strong>
                  </div>
                )}
                {Number(venue.rating) > 0 && (
                  <div className="venue-fact">
                    <span>Rating</span>
                    <strong className="venue-fact__rating"><span aria-hidden="true">★</span> {venue.rating}</strong>
                  </div>
                )}
                <div className="venue-fact">
                  <span>Working days</span>
                  <strong>{(venue.availability?.workingDays || [])
                    .map((day) => weekdayLabels[String(day).toLowerCase()] || day)
                    .join(', ') || 'Not listed'}</strong>
                </div>
                <div className="venue-fact">
                  <span>Opening hours</span>
                  <strong>{formatVenueHours(venue.availability)}</strong>
                </div>
                {getSupportedBookingTypes(venue.bookingTypes).includes('daily') && (
                  <div className="venue-fact">
                    <span>Daily rate</span>
                    <strong>{inrFormatter.format(venue.pricePerDay)} / day</strong>
                  </div>
                )}
                {getSupportedBookingTypes(venue.bookingTypes).includes('hourly') && (
                  <div className="venue-fact">
                    <span>Hourly rate</span>
                    <strong>{inrFormatter.format(venue.pricePerHour)} / hour</strong>
                  </div>
                )}
              </div>
            </section>

            <BookingPanel key={venue._id || venue.id || venueId} venue={venue} />
          </>
        )}
      </main>
    </div>
  )
}

function formatVenueHours(availability = {}) {
  const openingMinutes = parseTimeToMinutes(availability.openingTime)
  const closingMinutes = parseTimeToMinutes(availability.closingTime)

  if (openingMinutes === null || closingMinutes === null) return 'Not listed'
  return `${formatTime(openingMinutes)} – ${formatTime(closingMinutes)}`
}

export default VenueDetailsPage
