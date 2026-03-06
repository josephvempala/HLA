import { db } from '../db/index';
import { events, bookings, auditLogs } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { NotFoundError } from '../utils/errors';

export class BookingService {
  static async getBookingsByUser(userId: string) {
    return db
      .select({
        bookingId: bookings.id,
        createdAt: bookings.createdAt,
        eventId: events.id,
        eventName: events.name
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.userId, userId))
      .orderBy(sql`${bookings.createdAt} DESC`);
  }

  static async cancelBooking(bookingId: number, userId: string) {
    let failureReason: string | null = null;
    let targetEventId: number = 0;

    try {
      await db.transaction(async (tx: any) => {
        const deleteResult = await tx
          .delete(bookings)
          .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))
          .returning({ eventId: bookings.eventId });

        if (deleteResult.length === 0) {
          failureReason = 'Booking not found or unauthorized';
          tx.rollback();
        }

        targetEventId = deleteResult[0].eventId;

        await tx.update(events)
          .set({ bookedCount: sql`${events.bookedCount} - 1` })
          .where(eq(events.id, targetEventId));

        await tx.insert(auditLogs).values({
          operationType: 'CANCEL',
          eventId: targetEventId,
          userId,
          bookingId,
          outcome: 'SUCCESS',
          details: 'Cancellation successful'
        });
      });
    } catch (e: any) {
      if (failureReason) {
        throw new NotFoundError(failureReason);
      }
      throw e;
    }
  }
}
