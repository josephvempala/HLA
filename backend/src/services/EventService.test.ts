import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventService } from './EventService';
import { ConflictError } from '../utils/errors';

const mockDb = vi.hoisted(() => ({
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  orderBy: vi.fn(),
  transaction: vi.fn(),
  insert: vi.fn().mockReturnThis(),
  values: vi.fn().mockReturnThis(),
  returning: vi.fn(),
}));

vi.mock('../db/index', () => ({
  db: mockDb
}));

describe('EventService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllEvents', () => {
    it('should return all events', async () => {
      const mockEvents = [{ id: 1, name: 'Event 1' }];
      mockDb.orderBy.mockResolvedValueOnce(mockEvents);

      const result = await EventService.getAllEvents();

      expect(result).toEqual(mockEvents);
      expect(mockDb.select).toHaveBeenCalled();
    });
  });

  describe('bookEvent', () => {
    it('should throw ConflictError if booking already exists', async () => {
      mockDb.transaction.mockImplementation(async (cb) => {
        const txMock = {
          select: vi.fn().mockReturnThis(),
          from: vi.fn().mockReturnThis(),
          where: vi.fn().mockResolvedValue([{ id: 1 }]), // Existing booking
        };
        await cb(txMock);
      });
      mockDb.values.mockResolvedValueOnce({}); // For audit log

      await expect(EventService.bookEvent(1, 'user-1')).rejects.toThrow(ConflictError);
    });

    it('should throw ConflictError if event is sold out', async () => {
      mockDb.transaction.mockImplementation(async (cb) => {
        const txMock = {
          select: vi.fn().mockReturnThis(),
          from: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([]), // Update failed due to capacity logic
        };
        // Override where to handle the dual behavior: select (no existing) vs update (chain)
        let callCount = 0;
        txMock.where = vi.fn().mockImplementation(() => {
            if (callCount === 0) {
               callCount++;
               return Promise.resolve([]); // First query (select)
            }
            return txMock; // Second query (update)
        });
        
        await cb(txMock);
      });
      mockDb.values.mockResolvedValueOnce({}); 

      await expect(EventService.bookEvent(1, 'user-1')).rejects.toThrow(ConflictError);
    });

    it('should successfully book an event', async () => {
      mockDb.transaction.mockImplementation(async (cb) => {
        let whereCallCount = 0;
        const txMock = {
          select: vi.fn().mockReturnThis(),
          from: vi.fn().mockReturnThis(),
          where: vi.fn().mockImplementation(() => {
            if (whereCallCount === 0) {
                whereCallCount++;
                return Promise.resolve([]); // select bookings returns none
            }
            return txMock; // chaining for update
          }),
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          returning: vi.fn().mockImplementation(() => {
             if (whereCallCount === 1) {
                 whereCallCount++;
                 return Promise.resolve([{ id: 1 }]); // Return update success
             }
             return Promise.resolve([{ id: 100 }]); // Insert returning ID
          }),
          insert: vi.fn().mockImplementation(() => txMock),
          values: vi.fn().mockImplementation(() => txMock),
        };
        await cb(txMock);
      });

      const result = await EventService.bookEvent(1, 'user-1');
      expect(result).toHaveProperty('bookingId');
    });
  });
});
