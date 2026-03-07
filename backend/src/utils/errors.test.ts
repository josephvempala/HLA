import { describe, it, expect } from 'vitest';
import { AppError, NotFoundError, ConflictError, ValidationError } from './errors';

describe('Error Classes', () => {
  describe('AppError', () => {
    it('should create an error with message and statusCode', () => {
      const err = new AppError('Custom Error', 500);
      expect(err.message).toBe('Custom Error');
      expect(err.statusCode).toBe(500);
      expect(err).toBeInstanceOf(Error);
    });
  });

  describe('NotFoundError', () => {
    it('should create a 404 error with default message', () => {
      const err = new NotFoundError();
      expect(err.message).toBe('Not Found');
      expect(err.statusCode).toBe(404);
    });

    it('should allow a custom message', () => {
      const err = new NotFoundError('User not found');
      expect(err.message).toBe('User not found');
      expect(err.statusCode).toBe(404);
    });
  });

  describe('ConflictError', () => {
    it('should create a 409 error with default message', () => {
      const err = new ConflictError();
      expect(err.message).toBe('Conflict');
      expect(err.statusCode).toBe(409);
    });
  });

  describe('ValidationError', () => {
    it('should create a 400 error with default message', () => {
      const err = new ValidationError();
      expect(err.message).toBe('Validation Error');
      expect(err.statusCode).toBe(400);
    });
  });
});
