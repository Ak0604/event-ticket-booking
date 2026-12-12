import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Navbar from '../components/Navbar'

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ token: 'fake', user: { name: 'Alice', role: 'user' }, logout: vi.fn() }),
}))

function renderNavbar(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>
  )
}

describe('Navbar', () => {
  it('brand "TicketBooking" is a NavLink to "/" (aria-current="page" when on /)', () => {
    renderNavbar('/')
    const brand = screen.getByRole('link', { name: /TicketBooking/i })
    expect(brand).toHaveAttribute('href', '/')
    expect(brand).toHaveAttribute('aria-current', 'page')
  })

  it('contains an Events link to "/"', () => {
    renderNavbar('/')
    const link = screen.getByRole('link', { name: /^events$/i })
    expect(link).toHaveAttribute('href', '/')
  })
})
