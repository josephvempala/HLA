import { pgTable, serial, varchar, integer, timestamp, text, unique } from 'drizzle-orm/pg-core';

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  capacity: integer('capacity').notNull(),
  bookedCount: integer('booked_count').notNull().default(0),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
}, (t) => ({
  unq: unique("booking_unique_idx").on(t.eventId, t.userId)
}));

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  operationType: varchar('operation_type', { length: 50 }).notNull(),
  eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 255 }).notNull(),
  bookingId: integer('booking_id'),
  outcome: varchar('outcome', { length: 50 }).notNull(),
  timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow(),
  details: text('details'),
});
