# Event Booking System

A small event booking system demonstrating safe concurrency handling, cancellation flows, and robust audit logging.

## Tech Stack
- **Database:** PostgreSQL (Real relational database)
- **Backend:** Node.js, Express, TypeScript, `pg` (node-postgres)
- **Frontend:** Vue 3, Vite, TailwindCSS (v4), Axios, Lucide Vue

## Features
- **Concurrency-safe Bookings:** Books spots using atomic `UPDATE ... RETURNING` SQL queries. This guarantees that total bookings will never exceed capacity under any concurrent load.
- **Cancellation:** Users can cancel their bookings. The reserved spot is atomically returned to the available capacity.
- **Audit Logging:** Every mutating operation (Book, Cancel) writes an entry to the `audit_logs` table. This includes both successful and failed attempts (e.g., trying to book when sold out).
- **Responsive UI:** A simple frontend to view events, make bookings, check your reservations, and cancel them.

## Setup & Running

This project is fully containerized. You only need Docker installed.

### 1. Start the System
Run the following command in the root directory to build and spin up the database, backend, and frontend containers:
```bash
docker compose up -d --build
```
*(Note: Because the database schema is mapped to `/docker-entrypoint-initdb.d/`, PostgreSQL will automatically initialize the tables and seed data on first boot.)*

### 2. Access the Application
- **Frontend UI:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:3001](http://localhost:3001)

## Testing Concurrency
To prove the system strictly adheres to capacity under concurrent load, you can run the included load-testing script inside the backend container. The "Small Workshop" event has a strict capacity of **2**.

```bash
# Run the test against the backend container
docker compose exec backend node test_concurrency.js
```
You will see that exactly 2 bookings succeed, and 3 fail with "Event sold out or not found".
You can check the audit log for the result of these concurrent operations by running:
```bash
docker compose exec db psql -U postgres -d event_booking -c "SELECT operation_type, event_id, user_id, booking_id, outcome, details FROM audit_logs"
```

## Design Notes & Assumptions

### Concurrency Strategy
```sql
UPDATE events 
SET booked_count = booked_count + 1 
WHERE id = $1 AND booked_count < capacity 
RETURNING *
```
This is **atomic and thread-safe** in PostgreSQL. If the update affects 0 rows, it means the event is either fully booked or doesn't exist, preventing overbooking automatically.

### Cancelling and Returning Capacity
When a booking is cancelled, a transaction wraps the operation:
1. `DELETE FROM bookings WHERE id = $1 AND user_id = $2 RETURNING event_id`
2. If successful, `UPDATE events SET booked_count = booked_count - 1 WHERE id = $event_id`
3. Log `CANCEL` operation to `audit_logs`.
This guarantees that capacity is properly freed up and cannot become desynced from the actual active bookings.

### Audit Logging
The `audit_logs` table stores an immutable log of events. Every time a user hits the `/book` or `/cancel` endpoint, the system logs the outcome (`SUCCESS` or `FAILURE`). Since failed operations (like a booking failing due to lack of capacity) rollback the main transaction, I structured the booking endpoint to use an independent log insertion for failures, ensuring the audit trail tracks rejected requests.

### Assumptions
- **Authentication:** In a real app, users would log in via JWT/Sessions. For this prototype, the frontend accepts an arbitrary "User ID" string at the top right, simulating the authenticated user context.
- **Unique Bookings:** A single user cannot book the same event multiple times. This is enforced by a `UNIQUE(event_id, user_id)` constraint in the database.
- **Admin Access:** The "Audit Logs" tab in the navigation is only visible when the User ID is set to `admin`. This simulates role-based access control without requiring a real authentication system. The backend route `GET /events/:id/logs` is publicly accessible in this prototype; in a real system it would be protected by an auth middleware that checks for an admin role.
