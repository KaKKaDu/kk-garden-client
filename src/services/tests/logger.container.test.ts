import { describe, expect, it } from '@jest/globals';
import { getLoggerService } from '@/services/logger/logger.container';
import { LoggerService } from '@/services/logger/logger.service';

describe('getLoggerService', () => {
  it('returns a LoggerService', () => {
    expect(getLoggerService()).toBeInstanceOf(LoggerService);
  });

  it('returns the same instance every time', () => {
    expect(getLoggerService()).toBe(getLoggerService());
  });
});
