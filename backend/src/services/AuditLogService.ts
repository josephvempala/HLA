import { db } from '../db/index';
import { auditLogs, events } from '../db/schema';
import { eq, and, lt, desc } from 'drizzle-orm';

export class AuditLogService {
  static async getLogsByEvent(eventId: number, cursor?: number, limit: number = 20) {
    const query = db
      .select({
        id: auditLogs.id,
        operationType: auditLogs.operationType,
        eventId: auditLogs.eventId,
        eventName: events.name,
        userId: auditLogs.userId,
        bookingId: auditLogs.bookingId,
        outcome: auditLogs.outcome,
        timestamp: auditLogs.timestamp,
        details: auditLogs.details,
      })
      .from(auditLogs)
      .innerJoin(events, eq(auditLogs.eventId, events.id))
      .where(
        cursor 
          ? and(eq(auditLogs.eventId, eventId), lt(auditLogs.id, cursor))
          : eq(auditLogs.eventId, eventId)
      )
      .orderBy(desc(auditLogs.timestamp), desc(auditLogs.id))
      .limit(limit);

    return query;
  }

  static async getAllLogs() {
    return db
      .select({
        id: auditLogs.id,
        operationType: auditLogs.operationType,
        eventId: auditLogs.eventId,
        eventName: events.name,
        userId: auditLogs.userId,
        bookingId: auditLogs.bookingId,
        outcome: auditLogs.outcome,
        timestamp: auditLogs.timestamp,
        details: auditLogs.details,
      })
      .from(auditLogs)
      .innerJoin(events, eq(auditLogs.eventId, events.id))
      .orderBy(auditLogs.timestamp);
  }
}
