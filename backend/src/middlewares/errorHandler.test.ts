import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { errorHandler } from './errorHandler';
import { AppError } from '../utils/errors';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

vi.mock('../utils/logger', () => ({
  logger: {
    error: vi.fn(),
  },
}));

describe('errorHandler middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    nextFunction = vi.fn();
    vi.clearAllMocks();
  });

  it('should handle AppError and return the correct status and message', () => {
    const error = new AppError('Custom test error', 403);
    errorHandler(error, mockReq as Request, mockRes as Response, nextFunction);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Custom test error' });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('should handle ZodError and return 400 with details', () => {
    const error = new ZodError([{ code: 'custom', message: 'Invalid data', path: ['field'] }]);
    errorHandler(error, mockReq as Request, mockRes as Response, nextFunction);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: 'Validation Error',
      details: error.issues,
    });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('should handle generic errors as 500 Internal Server Error and log them', () => {
    const error = new Error('Some unexpected error');
    errorHandler(error, mockReq as Request, mockRes as Response, nextFunction);

    expect(logger.error).toHaveBeenCalledWith(error);
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
  });
});
