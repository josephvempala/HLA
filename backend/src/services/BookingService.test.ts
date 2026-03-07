import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BookingService } from './BookingService';
import { NotFoundError } from '../utils/errors';

const mockDb = vi.hoisted(() => ({
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  innerJoin: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  orderBy: vi.fn(),
  transaction: vi.fn(),
  insert: vi.fn().mockReturnThis(),
  values: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
  returning: vi.fn(),
  delete: vi.fn().mockReturnThis(),
}));

vi.mock('../db/index', () => ({
  db: mockDb
}));

describe('BookingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getBookingsByUser', () => {
    it('should query bookings for a specific user', async () => {
      const mockResult = [{ bookingId: 1, eventName: 'Test Event' }];
      mockDb.orderBy.mockResolvedValueOnce(mockResult);

      const result = await BookingService.getBookingsByUser('user-1');

      expect(mockDb.select).toHaveBeenCalled();
      expect(mockDb.from).toHaveBeenCalled();
      expect(mockDb.innerJoin).toHaveBeenCalled();
      expect(mockDb.where).toHaveBeenCalled();
      expect(mockDb.orderBy).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe('cancelBooking', () => {
    it('should throw NotFoundError if booking does not exist', async () => {
      mockDb.transaction.mockImplementation(async (cb) => {
        const txMock = {
          delete: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([]), // Empty array means not found
          rollback: vi.fn().mockImplementation(() => { throw new Error('Rollback'); }),
        };
        await cb(txMock);
      });

      await expect(BookingService.cancelBooking(1, 'user-1')).rejects.toThrow(NotFoundError);
    });

    it('should successfully cancel booking and update event', async () => {
      mockDb.transaction.mockImplementation(async (cb) => {
        const txMock = {
          delete: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([{ eventId: 10 }]),
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          insert: vi.fn().mockReturnThis(),
          values: vi.fn().mockResolvedValue({}),
        };
        await cb(txMock);
      });

      await expect(BookingService.cancelBooking(1, 'user-1')).resolves.not.toThrow();
    });
  });
});
