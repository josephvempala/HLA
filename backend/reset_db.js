const { pool } = require('./dist/db.js');
async function reset() {
  await pool.query('UPDATE events SET booked_count = 0');
  await pool.query('TRUNCATE TABLE bookings RESTART IDENTITY CASCADE');
  await pool.query('TRUNCATE TABLE audit_logs RESTART IDENTITY CASCADE');
  console.log('Database reset to empty state with 0 bookings.');
  process.exit(0);
}
reset();
