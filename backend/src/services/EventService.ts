import { db } from '../db/index';
import { events, bookings, auditLogs } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { ConflictError } from '../utils/errors';

export class EventService {
  static async getAllEvents() {
    return db.select().from(events).orderBy(events.id);
  }

  static async bookEvent(eventId: number, userId: string) {
    let failureReason: string | null = null;
    let newBookingId: number | null = null;

    try {
      await db.transaction(async (tx: any) => {
        // First check if booking already exists to prevent Postgres throwing unique constraint error during transaction
        const existingBooking = await tx
          .select()
          .from(bookings)
          .where(and(eq(bookings.eventId, eventId), eq(bookings.userId, userId)));
          
        if (existingBooking.length > 0) {
          failureReason = 'User already booked this event';
          throw new Error('ROLLBACK_DUPLICATE');
        }

        // Try to increment booked_count atomically
        const updateResult = await tx
          .update(events)
          .set({ bookedCount: sql`${events.bookedCount} + 1` })
          .where(and(eq(events.id, eventId), sql`${events.bookedCount} < ${events.capacity}`))
          .returning();

        if (updateResult.length === 0) {
          failureReason = 'Event sold out or not found';
          throw new Error('ROLLBACK_SOLD_OUT');
        }

        // Insert booking
        const bookingResult = await tx
          .insert(bookings)
          .values({ eventId, userId })
          .returning({ id: bookings.id });
          
        newBookingId = bookingResult[0].id;

        // Log success
        await tx.insert(auditLogs).values({
          operationType: 'BOOK',
          eventId,
          userId,
          bookingId: newBookingId,
          outcome: 'SUCCESS',
          details: 'Booking successful'
        });
      });

      return { bookingId: newBookingId };
    } catch (e: any) {
      if (e.message === 'ROLLBACK_SOLD_OUT' || e.message === 'ROLLBACK_DUPLICATE' || failureReason) {
        failureReason = failureReason || 'Booking failed';
        await db.insert(auditLogs).values({
          operationType: 'BOOK',
          eventId,
          userId,
          outcome: 'FAILURE',
          details: failureReason
        });
        throw new ConflictError(failureReason);
      }
      
      throw e;
    }
  }
}
