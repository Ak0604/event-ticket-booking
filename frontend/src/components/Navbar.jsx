import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkCls = ({ isActive }) =>
  `text-sm transition-colors ${isActive ? 'text-accent font-medium' : 'text-soft hover:text-ink'}`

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
    <nav className="bg-surface border-b border-border">
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand */}
        <NavLink to="/" end className="text-base font-semibold text-ink tracking-tight">
          TicketBooking
        </NavLink>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {token ? (
            <>
              <NavLink to="/" end className={({ isActive }) => `flex items-center gap-1.5 ${linkCls({ isActive })}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1-1-1H9a1 1 0 0 1-1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6H2a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                </svg>
                Home
              </NavLink>
              <NavLink to="/bookings" className={linkCls}>My Bookings</NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={linkCls}>Admin</NavLink>
              )}
              <span className="text-xs text-faint border-l border-border pl-6">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-soft hover:text-ink border border-border hover:border-faint px-3 py-1.5 rounded-lg transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkCls}>Sign in</NavLink>
              <NavLink to="/register" className="text-sm font-medium bg-accent hover:bg-accenthover text-white px-4 py-1.5 rounded-lg transition-colors">
                Register
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-soft hover:text-ink p-2 -mr-2 rounded-lg transition-colors"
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

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-1">
          {token ? (
            <>
              <NavLink to="/" end onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-accentfaint text-accent font-medium' : 'text-soft hover:text-ink hover:bg-canvas'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1-1-1H9a1 1 0 0 1-1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6H2a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                </svg>
                Home
              </NavLink>
              <NavLink to="/bookings" onClick={() => setOpen(false)}
                className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-accentfaint text-accent font-medium' : 'text-soft hover:text-ink hover:bg-canvas'}`}>
                My Bookings
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" onClick={() => setOpen(false)}
                  className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-accentfaint text-accent font-medium' : 'text-soft hover:text-ink hover:bg-canvas'}`}>
                  Admin
                </NavLink>
              )}
              <div className="pt-2 mt-1 border-t border-border flex items-center justify-between px-3">
                <span className="text-xs text-faint">{user?.name}</span>
                <button onClick={handleLogout} className="text-sm text-soft hover:text-ink py-1.5 transition-colors">Logout</button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-soft hover:text-ink hover:bg-canvas transition-colors">
                Sign in
              </NavLink>
              <NavLink to="/register" onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium bg-accent hover:bg-accenthover text-white text-center transition-colors">
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
