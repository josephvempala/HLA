async function test() {
  // Try to cancel booking 1 for user_0
  const cancelRes = await fetch('http://localhost:3001/bookings/1/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'user_0' })
  });
  console.log('Cancel:', await cancelRes.json());

  // Try to book again
  const bookRes = await fetch('http://localhost:3001/events/2/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'user_5' })
  });
  console.log('Re-book:', await bookRes.json());
}
test();
