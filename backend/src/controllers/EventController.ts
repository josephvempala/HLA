import { Request, Response } from 'express';
import { EventService } from '../services/EventService';
import asyncHandler from 'express-async-handler';

export class EventController {
  static getAllEvents = asyncHandler(async (req: Request, res: Response) => {
    const events = await EventService.getAllEvents();
    res.status(200).json(events);
  });

  static bookEvent = asyncHandler(async (req: Request, res: Response) => {
    const eventId = parseInt(req.params.id as string, 10);
    const { userId } = req.body;

    const result = await EventService.bookEvent(eventId, userId);
    res.status(201).json({ message: 'Booking successful', ...result });
  });
}
