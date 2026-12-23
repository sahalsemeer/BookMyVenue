import HomePage from './features/home/pages/HomePage.jsx'
import LoginPage from './features/auth/pages/LoginPage.jsx'
import VenueDetailsPage from './features/home/pages/VenueDetails.jsx'
import BookingSummaryPage from './features/booking/pages/BookingSummary.jsx'
import MyBookingsPage from './features/booking/pages/MyBookingsPage.jsx'
import BookingDetailsPage from './features/booking/pages/BookingDetailsPage.jsx'

import { Navigate, Route, Routes } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/venues/:id" element={<VenueDetailsPage />} />
      <Route path="/bookings" element={<MyBookingsPage />} />
      <Route path="/bookings/:bookingId" element={<BookingDetailsPage />} />
      <Route path="/bookings/:bookingId/summary" element={<BookingSummaryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
