import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/" className="text-xl font-bold tracking-tight">TicketBooking</Link>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {token ? (
          <>
            <Link to="/bookings" className="hover:text-indigo-200 transition-colors">My Bookings</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="hover:text-indigo-200 transition-colors">Admin</Link>
            )}
            <span className="text-indigo-300">{user?.name}</span>
            <button onClick={handleLogout} className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded transition-colors">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-indigo-200 transition-colors">Login</Link>
            <Link to="/register" className="bg-white text-indigo-700 hover:bg-indigo-50 px-3 py-1 rounded font-medium transition-colors">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
