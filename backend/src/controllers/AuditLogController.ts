import { Request, Response } from 'express';
import { AuditLogService } from '../services/AuditLogService';
import asyncHandler from 'express-async-handler';

export class AuditLogController {
  static getLogsByEvent = asyncHandler(async (req: Request, res: Response) => {
    const eventId = parseInt(req.params.id as string, 10);
    const cursor = req.query.cursor ? parseInt(req.query.cursor as string, 10) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

    const logs = await AuditLogService.getLogsByEvent(eventId, cursor, limit);
    res.status(200).json(logs);
  });
}
