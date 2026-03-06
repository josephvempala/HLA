async function test() {
  const promises = [];
  // small workshop has capacity 2
  for (let i = 0; i < 5; i++) {
    promises.push(
      fetch('http://localhost:3001/events/2/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'user_' + i })
      }).then(res => res.json())
    );
  }
  const results = await Promise.all(promises);
  console.log(results);
}
test();
