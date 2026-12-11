import { useState } from 'react'
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import BookingModal from './components/BookingModal'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import Admin from './pages/Admin'
import Events from './pages/Events'
import Login from './pages/Login'
import MyBookings from './pages/MyBookings'
import Register from './pages/Register'

function AppRoutes() {
  const [bookingEvent, setBookingEvent] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  function handleBookSuccess() {
    setBookingEvent(null)
    setRefreshKey(k => k + 1)
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Events key={refreshKey} onBook={setBookingEvent} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>
      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onSuccess={handleBookSuccess}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  )
}
