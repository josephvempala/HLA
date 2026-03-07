import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import { EventController } from './EventController';
import { EventService } from '../services/EventService';

vi.mock('../services/EventService', () => ({
  EventService: {
    getAllEvents: vi.fn(),
    bookEvent: vi.fn(),
  }
}));

describe('EventController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockReq = {
      params: {},
      body: {},
    };
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
  });

  describe('getAllEvents', () => {
    it('should call EventService.getAllEvents and return 200 with events', async () => {
      const mockEvents = [{ id: 1, name: 'Concert' }];
      (EventService.getAllEvents as any).mockResolvedValue(mockEvents);

      await EventController.getAllEvents(mockReq as Request, mockRes as Response, nextFunction);

      expect(EventService.getAllEvents).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockEvents);
    });
  });

  describe('bookEvent', () => {
    it('should call EventService.bookEvent and return 201 on success', async () => {
      mockReq.params = { id: '1' };
      mockReq.body = { userId: 'user-123' };
      
      const mockResult = { bookingId: 100 };
      (EventService.bookEvent as any).mockResolvedValue(mockResult);

      await EventController.bookEvent(mockReq as Request, mockRes as Response, nextFunction);

      expect(EventService.bookEvent).toHaveBeenCalledWith(1, 'user-123');
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Booking successful',
        bookingId: 100
      });
    });
  });
});
