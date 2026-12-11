# Event Ticket Booking System – Incubyte TDD Kata

I'm Atharva, a fresher building this for Incubyte's Software Craftsperson assessment.
Deadline: Sat 13 Dec 2026, 10:00 PM IST. Reviewers read the commit history, the tests and the code closely,
and the interview will ask me to explain my own code. Help me build it so I understand every line.

## How to work with me

- Work in small steps. One behaviour at a time.
- Before writing code, tell me in 2-3 sentences what we're about to do and why.
- After each step, explain what the code does in plain language. If I ask "why", give the trade-off.
- Prefer letting me write or edit the code myself when it's short; suggest, don't take over.
- Never write the whole feature in one go. Never copy code from other repositories.

## TDD is mandatory (Red → Green → Refactor)

For every behaviour:
1. RED: write one failing test. Run it and show me it fails. Commit: `test: <behaviour>`
2. GREEN: write the minimum code to pass. Run all tests. Commit: `feat: <behaviour>`
3. REFACTOR: clean up if useful, tests still green. Commit: `refactor: <what>`

Do not write implementation code before its test exists and has been seen failing.

## Commits

- Commit after every red, green and refactor step, with a clear conventional message.
- Every commit where AI helped must end with two blank lines, one line on how AI was used, then:
  `Co-authored-by: Claude <noreply@anthropic.com>`
- Ask me before committing; never push without asking.
- Shell rules: never use `cd` or `Set-Location`. Run git as `git -C "C:/Users/athar/Music/event-ticket-booking" <command>` with add and commit as separate commands. Run tests as `npm test --prefix backend` from the project root.

## Stack

- Backend: Node.js + Express, MongoDB (Mongoose), JWT auth, bcrypt. Tests: Jest + Supertest,
  mongodb-memory-server for test runs only (the app itself must use a real MongoDB).
- Frontend: React (Vite) + Tailwind CSS.
- Layout:
  - backend/src/{routes,controllers,services,models,middleware,config}
  - backend/tests/
  - frontend/
  - prompts/ (my full, unedited AI chat exports – never edit or summarise these)

Keep business logic in services, not in routes or controllers.

## Required API

- POST /api/auth/register, POST /api/auth/login
- POST /api/events (admin), GET /api/events, GET /api/events/search
  (name, venue, category, date range, price range), PUT /api/events/:id (admin), DELETE /api/events/:id (admin)
- POST /api/events/:id/book { "tickets": n }, POST /api/events/:id/add-seats { "seats": n } (admin)
- GET /api/bookings/me, POST /api/bookings/:id/cancel

Event fields: id, eventCode (unique), name, venue, category (concert, conference, sports, theatre),
dateTime, ticketPrice, seatsAvailable.

## Business rules (each needs tests)

1. Event code is unique on create AND update; duplicates rejected with a clear error.
2. Tickets must be a whole number ≥ 1 and ≤ seats available; on rejection seats don't change.
3. Events whose date/time has passed cannot be booked.
4. A booking stores user, event, tickets, totalPrice (price at booking time × tickets),
   bookedAt and status (confirmed | cancelled).
5. Only the booking's owner can cancel, only before the event starts, and only once.
   Cancelling sets status to cancelled and returns the tickets to seats available.
6. Seat changes on booking must be safe against two requests at once (use an atomic update).

## Frontend must have

Register/login, upcoming events dashboard, search/filter, Book button with ticket count
(disabled when sold out or started), My Bookings with Cancel, admin forms (add/update/delete event, add seats).
Responsive and good-looking.

## Deliverables to remember

README.md with: project explanation, local setup (backend + frontend), screenshots, a test report,
and a "My AI Usage" section (tools, how used, reflection). Optional: live deploy + GitHub Actions CI.
