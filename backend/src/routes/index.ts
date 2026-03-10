import { Router } from 'express';
import { z } from 'zod';
import { EventController } from '../controllers/EventController';
import { BookingController } from '../controllers/BookingController';
import { AuditLogController } from '../controllers/AuditLogController';
import { validate } from '../middlewares/validate';

const router = Router();

// Validation Schemas
const bookEventSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/) }),
  body: z.object({ userId: z.string().min(1, 'User ID is required') })
});

const getBookingsSchema = z.object({
  query: z.object({ userId: z.string().min(1, 'User ID is required') })
});

const cancelBookingSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/) }),
  body: z.object({ userId: z.string().min(1, 'User ID is required') })
});

// Event Routes
router.get('/events', EventController.getAllEvents);
router.post('/events/:id/book', validate(bookEventSchema), EventController.bookEvent);
router.get('/events/:id/logs', AuditLogController.getLogsByEvent);

// Booking Routes
router.get('/bookings', validate(getBookingsSchema), BookingController.getUserBookings);
router.post('/bookings/:id/cancel', validate(cancelBookingSchema), BookingController.cancelBooking);

export default router;
