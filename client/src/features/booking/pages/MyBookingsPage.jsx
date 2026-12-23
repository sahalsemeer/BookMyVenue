import { useEffect, useState } from 'react'
import SiteNavbar from '../../../components/layout/SiteNavbar.jsx'
import { Spinner } from '../../../components/ui/index.js'
import api from '../../../services/api.js'
import BookingCard from '../components/BookingCard.jsx'

function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadBookings() {
      try {
        const response = await api.get('/bookings')
        setBookings(response.data.bookings)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load bookings. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [])

  return (
    <div className="app-shell">
      <SiteNavbar />
      <main className="content-container my-bookings-main">
        <div className="venues-heading">
          <div>
            <p className="eyebrow">Your reservations</p>
            <h1>My Bookings</h1>
          </div>
        </div>
        {loading && (
          <div className="status-panel">
            <Spinner label="Loading bookings" />
            <p>Loading bookings…</p>
          </div>
        )}
        {!loading && error && <p className="my-bookings-error" role="alert">{error}</p>}
        {!loading && !error && bookings.length === 0 && (
          <div className="status-panel"><p>No bookings found.</p></div>
        )}
        {!loading && !error && bookings.length > 0 && (
          <div className="my-bookings-list">
            {bookings.map((booking) => <BookingCard key={booking._id} booking={booking} />)}
          </div>
        )}
      </main>
    </div>
  )
}

export default MyBookingsPage
