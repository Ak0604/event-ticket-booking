# Event Ticket Booking System

A full-stack web application for browsing, booking and managing event tickets. Built as the Incubyte Software Craftsperson assessment kata, with strict TDD (Red → Green → Refactor) throughout.

---

## Features

**Users**
- Register and log in with JWT-based authentication
- Browse upcoming events in a responsive card grid
- Search and filter by name, venue, category, date range, and price range
- Book tickets (quantity picker; sold-out / started events are disabled)
- View all personal bookings and cancel any confirmed booking before the event starts

**Admins**
- Create, edit and delete events
- Add extra seats to any event
- Admin role is set directly in the database (see [Making an admin user](#making-an-admin-user))

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 5, Mongoose, JWT, bcryptjs |
| Database | MongoDB (Atlas or local) |
| Frontend | React 19, Vite, Tailwind CSS v4, Axios |
| Testing (backend) | Jest, Supertest, real MongoDB test database |
| Testing (frontend) | Vitest, React Testing Library |

---

## Architecture

```
event-ticket-booking/
├── backend/
│   ├── index.js              # entry point – connects DB, starts server (port 5000)
│   ├── .env.example
│   └── src/
│       ├── app.js            # Express app (routes wired, no DB logic)
│       ├── routes/           # auth.js, events.js, bookings.js
│       ├── controllers/      # thin: parse request, call service, send response
│       ├── services/         # all business logic lives here
│       │   ├── authService.js
│       │   ├── eventService.js
│       │   └── bookingService.js
│       ├── models/           # Mongoose schemas: User, Event, Booking
│       ├── middleware/        # authenticate, authorizeAdmin, validateObjectId
│       └── config/
├── frontend/
│   └── src/
│       ├── api/client.js     # Axios instance pointing at http://localhost:5000/api
│       ├── context/          # AuthProvider, useAuth
│       ├── components/       # Navbar, BookingModal, ProtectedRoute
│       ├── pages/            # Login, Register, Events, MyBookings, Admin
│       ├── utils/            # formatPrice, formatDateTime
│       └── test/             # Vitest + RTL tests
├── backend/tests/            # Jest + Supertest integration tests
│   ├── auth.test.js
│   ├── events.test.js
│   └── bookings.test.js
└── docs/screenshots/
```

**Business logic in services:** controllers only parse the HTTP request and delegate to the service layer. Services own all validation, DB queries, and error throws.

**Atomic seat update (anti-oversell):** `bookingService.bookEvent` uses a single `findOneAndUpdate` with a `$gte` condition and `$inc` in one MongoDB operation. If two requests race, only the one that finds `seatsAvailable >= tickets` wins; the other gets a 400. The concurrent-booking test (`bookings.test.js` → "concurrent booking") verifies exactly 3 of 10 simultaneous requests succeed when only 3 seats remain.

---

## Setup

### Prerequisites

- Node.js ≥ 18
- MongoDB Atlas cluster **or** a local MongoDB instance (≥ 6)

### Clone

```bash
git clone <repo-url>
cd event-ticket-booking
```

### Backend environment

Copy the example file and fill in real values:

```bash
cp backend/.env.example backend/.env
```

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Connection string for the production/dev database |
| `MONGO_URI_TEST` | Connection string for the test database (separate DB, wiped before each test) |
| `JWT_SECRET` | Any long random string used to sign tokens |
| `PORT` | Port the Express server listens on (defaults to `5000`) |

### Frontend environment

The frontend has no `.env` file. `frontend/src/api/client.js` hardcodes the API base URL as `http://localhost:5000/api`. If you change the backend port, update that file.

### Install and run

```bash
# Backend
npm install --prefix backend
npm run dev --prefix backend     # nodemon-style watch via node --watch

# Frontend (separate terminal)
npm install --prefix frontend
npm run dev --prefix frontend    # Vite dev server at http://localhost:5173
```

### Making an admin user

There is no seed script. To promote a user to admin:

1. Register normally through the app or `POST /api/auth/register`.
2. Open MongoDB Compass (or `mongosh`) and run:
   ```js
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
   ```
3. Log out and log back in. The JWT now carries the admin role.

---

## API reference

All protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Register a new user |
| `POST` | `/api/auth/login` | — | Log in; returns JWT |
| `GET` | `/api/events` | — | List upcoming events (future dateTime only) |
| `GET` | `/api/events/search` | — | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create an event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | User | Book tickets `{ "tickets": n }` |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats `{ "seats": n }` |
| `GET` | `/api/bookings/me` | User | List the authenticated user's bookings |
| `POST` | `/api/bookings/:id/cancel` | User | Cancel a booking |

---

## Business rules

Each rule is tested in `backend/tests/`.

| # | Rule | Test file → describe / it |
|---|---|---|
| 1 | `eventCode` must be unique on create and on update | `events.test.js` → "returns 400 when eventCode already exists" and "returns 400 when updating to an eventCode that already exists" |
| 2 | `tickets` must be a whole number ≥ 1 and ≤ seats available; on rejection seats don't change | `bookings.test.js` → "returns 400 for 0 tickets", "negative tickets", "decimal tickets", "tickets exceed seatsAvailable" |
| 3 | Events whose `dateTime` has passed cannot be booked | `bookings.test.js` → "returns 400 when booking an event that has already started" |
| 4 | A booking stores `user`, `event`, `tickets`, `totalPrice` (price at booking time × tickets), `bookedAt`, and `status` | `bookings.test.js` → "returns 201 with booking fields" and "totalPrice is locked at booking time" |
| 5 | Only the booking's owner can cancel; only before the event starts; only once | `bookings.test.js` → "returns 403 when another user tries to cancel", "returns 400 when cancelling an already cancelled booking", "returns 400 when cancelling after the event has started" |
| 6 | Seat decrement is atomic (prevents overselling under concurrent requests) | `bookings.test.js` → "concurrent booking" – exactly 3 of 10 simultaneous requests succeed when only 3 seats remain |

---

## Testing

### Run backend tests

```bash
npm test --prefix backend
```

Runs Jest with `--runInBand` (serial) and `--forceExit`. Uses `MONGO_URI_TEST` — a separate database that is wiped (`deleteMany`) before each test.

### Run frontend tests

```bash
npm test --prefix frontend
```

Runs Vitest in run mode. Tests use jsdom and React Testing Library; no real network calls.

### TDD approach

Every feature was built Red → Green → Refactor:

1. **RED** – write one failing test, commit `test: <behaviour>`
2. **GREEN** – write the minimum code to pass, commit `feat: <behaviour>`
3. **REFACTOR** – clean up if useful, commit `refactor: <what>`

To see this in the git log:

```bash
git log --oneline | grep -E "^[a-f0-9]+ (test|feat|refactor):"
```

Example sequence from the history:
```
efbee3b test: ticketPrice with more than 2 decimal places returns 400 on create and update
cb2f607 feat: reject ticketPrice with more than 2 decimal places
5f6b367 test: totalPrice rounded to 2 decimal places for fractional ticket prices
eaac46d feat: round totalPrice to 2 decimal places in booking service
```

### Test report

_Date: 2026-12-13_

**Backend (Jest + Supertest)**
```
Test Suites: 3 passed, 3 total
Tests:       50 passed, 50 total
Snapshots:   0 total
Time:        55.832 s
```

**Frontend (Vitest + RTL)**
```
Test Files  6 passed (6)
     Tests  21 passed (21)
  Duration  3.95s
```

---

## Screenshots

> Place screenshots in `docs/screenshots/` and they will appear below.

---

## Known limitations / design decisions

**`GET /api/events` returns only upcoming events.**
`eventService.getUpcomingEvents` filters `dateTime: { $gt: new Date() }`. Past events exist in the database but are hidden from the main listing. The admin form also uses this endpoint, so admins only see upcoming events in the UI.

**Floating-point rounding for `totalPrice`.**
`totalPrice` is calculated as `Math.round(price * tickets * 100) / 100`. This avoids most float drift for two-decimal prices but is not arbitrary-precision arithmetic. The model also enforces `ticketPrice` to at most 2 decimal places.

**Tests use a separate database, not an in-memory server.**
`MONGO_URI_TEST` points at a real MongoDB instance (Atlas or local). Each test file calls `deleteMany` on all collections in `beforeEach` for isolation. This keeps tests close to production behaviour at the cost of needing a running MongoDB for tests.

**`--forceExit` in Jest.**
The MongoDB Atlas driver keeps an internal monitoring timer alive after `mongoose.disconnect()`, which prevents Jest from exiting naturally. `--forceExit` terminates the process once all tests finish. `--runInBand` keeps test suites serial so they all share one Mongoose connection.

**No admin seed script.**
Admin role is granted by directly editing the `role` field in the database. There is no `/api/auth/register-admin` endpoint or seed script by design — escalation to admin is an operator action.

---

## My AI Usage

### Tools used

> **[DRAFT – rewrite this in your own words]**
> e.g. Claude Code (claude-sonnet-4-6) via the CLI.

### How I used them

> **[DRAFT – rewrite this in your own words]**
> e.g. I used AI to help plan each TDD step — asking "what should the failing test look like for this behaviour?" before writing any implementation. I read and understood every line before committing it.

### Reflection

> **[DRAFT – rewrite this in your own words]**
> e.g. What worked well, what surprised you, how it changed (or didn't change) how you think about writing code, what you would do differently next time.
