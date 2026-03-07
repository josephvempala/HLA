import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import request from 'supertest';
import path from 'path';

describe('Integration Tests - Routes (E2E)', () => {
  let pgContainer: any;
  let app: any;
  let db: any;
  let pool: any;
  let events: any;
  let bookings: any;
  let auditLogs: any;

  beforeAll(async () => {
    // 1. Start test container
    pgContainer = await new PostgreSqlContainer('postgres:18').start();

    // 2. Set environment variables for db/index.ts and drizzle.config.ts
    process.env.DB_HOST = pgContainer.getHost();
    process.env.DB_PORT = pgContainer.getPort().toString();
    process.env.DB_USER = pgContainer.getUsername();
    process.env.DB_PASSWORD = pgContainer.getPassword();
    process.env.DB_NAME = pgContainer.getDatabase();
    process.env.LOG_LEVEL = 'silent'; // Disable pino logger noise

    // 4. Dynamically import app and db to use new env vars
    // Paths are relative to this file: backend/src/routes/integration.test.ts
    const appModule = await import('../server');
    app = appModule.default;

    const dbModule = await import('../db/index');
    db = dbModule.db;
    pool = dbModule.pool;

    // 3. Apply migrations from the generated drizzle/ folder (same files used in prod)
    const migrationsFolder = path.resolve(__dirname, '../../drizzle');
    await migrate(db, { migrationsFolder });

    const schemaModule = await import('../db/schema');
    events = schemaModule.events;
    bookings = schemaModule.bookings;
    auditLogs = schemaModule.auditLogs;
  }, 120000); // higher timeout for downloading pg image

  afterAll(async () => {
    if (pool) {
      await pool.end();
    }
    if (pgContainer) {
      await pgContainer.stop();
    }
  });

  beforeEach(async () => {
    // Clear databases
    await db.delete(auditLogs);
    await db.delete(bookings);
    await db.delete(events);

    // Seed events
    await db.insert(events).values([
      { id: 1, name: 'Concert A', capacity: 10, bookedCount: 0, startDate: new Date('2026-10-10'), endDate: new Date('2026-10-11') },
      { id: 2, name: 'Workshop B', capacity: 2, bookedCount: 2, startDate: new Date('2026-11-10'), endDate: new Date('2026-11-11') }, // Sold out
    ]);
  });

  describe('GET /events', () => {
    it('should return a list of events', async () => {
      const res = await request(app).get('/events');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body[0].name).toBe('Concert A');
    });
  });

  describe('POST /events/:id/book', () => {
    it('should successfully book an event', async () => {
      const res = await request(app)
        .post('/events/1/book')
        .send({ userId: 'user-xyz' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('bookingId');
    });

    it('should return 400 for validation errors (missing payload)', async () => {
      const res = await request(app).post('/events/1/book');
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation Error');
    });

    it('should return 409 if event is sold out', async () => {
      const res = await request(app)
        .post('/events/2/book')
        .send({ userId: 'user-xyz' });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Event sold out or not found');
    });
  });

  describe('GET /bookings', () => {
    it('should return user bookings', async () => {
      await request(app).post('/events/1/book').send({ userId: 'user-abc' });

      const res = await request(app).get('/bookings?userId=user-abc');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].eventName).toBe('Concert A');
    });
  });

  describe('POST /bookings/:id/cancel', () => {
    it('should successfully cancel a booking', async () => {
      const bookRes = await request(app).post('/events/1/book').send({ userId: 'user-def' });
      const bookingId = bookRes.body.bookingId;

      const res = await request(app)
        .post(`/bookings/${bookingId}/cancel`)
        .send({ userId: 'user-def' });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Cancellation successful');
    });

    it('should return 404 for nonexistent booking', async () => {
      const res = await request(app)
        .post('/bookings/999/cancel')
        .send({ userId: 'user-def' });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Booking not found or unauthorized');
    });
  });
});
