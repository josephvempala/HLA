import { describe, it, expect } from 'vitest';
import { logger } from './logger';

describe('Logger', () => {
  it('should be defined', () => {
    expect(logger).toBeDefined();
  });

  it('should have a logging level defined', () => {
    expect(logger.level).toBeDefined();
    expect(typeof logger.level).toBe('string');
  });
});
