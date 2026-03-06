import { Request, Response } from 'express';
import { BookingService } from '../services/BookingService';
import asyncHandler from 'express-async-handler';

export class BookingController {
  static getUserBookings = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.query.userId as string;
    const bookings = await BookingService.getBookingsByUser(userId);
    res.status(200).json(bookings);
  });

  static cancelBooking = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = parseInt(req.params.id as string, 10);
    const { userId } = req.body;

    await BookingService.cancelBooking(bookingId, userId);
    res.status(200).json({ message: 'Cancellation successful' });
  });
}
