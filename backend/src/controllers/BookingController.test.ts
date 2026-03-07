import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import { BookingController } from './BookingController';
import { BookingService } from '../services/BookingService';

vi.mock('../services/BookingService', () => ({
  BookingService: {
    getBookingsByUser: vi.fn(),
    cancelBooking: vi.fn(),
  }
}));

describe('BookingController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockReq = {
      params: {},
      query: {},
      body: {},
    };
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
  });

  describe('getUserBookings', () => {
    it('should query bookings by userId and return 200', async () => {
      mockReq.query = { userId: 'user-456' };
      const mockBookings = [{ bookingId: 1, eventName: 'Test Event' }];
      (BookingService.getBookingsByUser as any).mockResolvedValue(mockBookings);

      await BookingController.getUserBookings(mockReq as Request, mockRes as Response, nextFunction);

      expect(BookingService.getBookingsByUser).toHaveBeenCalledWith('user-456');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockBookings);
    });
  });

  describe('cancelBooking', () => {
    it('should call cancelBooking and return 200 message', async () => {
      mockReq.params = { id: '5' };
      mockReq.body = { userId: 'user-789' };
      
      (BookingService.cancelBooking as any).mockResolvedValue();

      await BookingController.cancelBooking(mockReq as Request, mockRes as Response, nextFunction);

      expect(BookingService.cancelBooking).toHaveBeenCalledWith(5, 'user-789');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Cancellation successful' });
    });
  });
});
