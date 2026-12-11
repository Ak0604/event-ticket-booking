# Event Ticket Booking System

> Full README (setup, screenshots, test report, AI usage) will be added before submission.

## Notes

**Why `--forceExit` in jest:** The MongoDB Atlas driver keeps an internal monitoring timer alive after `mongoose.disconnect()`, preventing Jest from exiting naturally; `--forceExit` terminates the process once all tests pass.
