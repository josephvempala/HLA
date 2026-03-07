import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from './validate';

describe('validate middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
      query: {},
      params: {},
    };
    mockRes = {};
    nextFunction = vi.fn();
  });

  const schema = z.object({
    body: z.object({
      name: z.string(),
    }),
  });

  it('should call next() if validation passes', async () => {
    mockReq.body = { name: 'John Doe' };
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, nextFunction);

    expect(nextFunction).toHaveBeenCalledWith(); // called without arguments
  });

  it('should pass error to next() if validation fails', async () => {
    mockReq.body = { age: 25 }; // Missing 'name' required by schema
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, nextFunction);

    expect(nextFunction).toHaveBeenCalled();
    const errorArg = (nextFunction as any).mock.calls[0][0];
    expect(errorArg).toBeInstanceOf(z.ZodError);
    expect(errorArg.issues[0].code).toBe('invalid_type');
  });
});
