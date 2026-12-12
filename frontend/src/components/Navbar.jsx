import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const desktopLink = ({ isActive }) =>
  `text-sm font-medium transition-colors ${isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-100'}`

const mobileLink = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-amber-500/10 text-amber-400' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'}`

export default function Navbar() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
    setOpen(false)
  }

  return (
    <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand */}
        <NavLink to="/" end className="font-display text-xl font-bold text-amber-400 tracking-tight">
          TicketBooking
        </NavLink>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-5">
          {token ? (
            <>
              <NavLink to="/" end className={({ isActive }) => `flex items-center gap-1.5 ${desktopLink({ isActive })}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1-1-1H9a1 1 0 0 1-1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6H2a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                </svg>
                Home
              </NavLink>
              <NavLink to="/bookings" className={desktopLink}>My Bookings</NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={desktopLink}>Admin</NavLink>
              )}
              <span className="text-xs text-slate-600 border-l border-slate-800 pl-5">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={desktopLink}>Sign in</NavLink>
              <NavLink to="/register" className="text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-1.5 rounded-lg transition-colors">
                Register
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden text-slate-400 hover:text-slate-100 p-2 -mr-2 rounded-lg transition-colors"
          onClick={() => setOpen(o => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M3 6.75A.75.75 0 0 1 3.75 6h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 6.75ZM3 12a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12Zm0 5.25a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="sm:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1">
          {token ? (
            <>
              <NavLink to="/" end onClick={() => setOpen(false)} className={mobileLink}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1-1-1H9a1 1 0 0 1-1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6H2a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                </svg>
                Home
              </NavLink>
              <NavLink to="/bookings" onClick={() => setOpen(false)} className={mobileLink}>My Bookings</NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" onClick={() => setOpen(false)} className={mobileLink}>Admin</NavLink>
              )}
              <div className="pt-2 mt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 px-3">{user?.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-slate-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setOpen(false)} className={mobileLink}>Sign in</NavLink>
              <NavLink to="/register" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 text-center transition-colors">
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
