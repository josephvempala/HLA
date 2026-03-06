import { db } from './index';
import { events } from './schema';

async function main() {
  try {
    const existingEvents = await db.select().from(events);
    if (existingEvents.length === 0) {
      console.log('Seeding initial events...');
      await db.insert(events).values([
        { name: 'Tech Conference 2026', capacity: 100 },
        { name: 'Small Workshop', capacity: 2 },
        { name: 'VIP Meetup', capacity: 5 },
      ]);
      console.log('Seeding complete.');
    } else {
      console.log('Events already exist, skipping seed.');
    }
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

main();
