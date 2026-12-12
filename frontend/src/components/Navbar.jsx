import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navLinkClass = ({ isActive }) =>
  `hover:text-indigo-200 transition-colors${isActive ? ' font-semibold' : ''}`

export default function Navbar() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <NavLink to="/" end className="text-xl font-bold tracking-tight">TicketBooking</NavLink>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {token ? (
          <>
            <NavLink to="/" end className={navLinkClass}>Events</NavLink>
            <NavLink to="/bookings" className={navLinkClass}>My Bookings</NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>
            )}
            <span className="text-indigo-300">{user?.name}</span>
            <button onClick={handleLogout} className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded transition-colors">
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={navLinkClass}>Login</NavLink>
            <NavLink to="/register" className="bg-white text-indigo-700 hover:bg-indigo-50 px-3 py-1 rounded font-medium transition-colors">
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  )
}
