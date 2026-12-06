import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { LoggerService } from '@/services/logger/logger.service';

describe('LoggerService', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(console, 'info').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('sends each level to the matching console method', () => {
    const logger = new LoggerService();

    logger.log('info', 'a');
    logger.log('warn', 'b');
    logger.log('error', 'c');

    expect(console.info).toHaveBeenCalledWith('a');
    expect(console.warn).toHaveBeenCalledWith('b');
    expect(console.error).toHaveBeenCalledWith('c');
  });

  it('has short methods for each level', () => {
    const logger = new LoggerService();

    logger.info('i');
    logger.warn('w');
    logger.error('e');

    expect(console.info).toHaveBeenCalledWith('i');
    expect(console.warn).toHaveBeenCalledWith('w');
    expect(console.error).toHaveBeenCalledWith('e');
  });

  it('ignores an unknown level', () => {
    new LoggerService().log('debug' as never, 'x');

    expect(console.info).not.toHaveBeenCalled();
    expect(console.error).not.toHaveBeenCalled();
  });

  it('reports a success as info', () => {
    new LoggerService().report('Load garden', { success: true, data: {} });

    expect(console.info).toHaveBeenCalledWith('Operation successful: Load garden');
  });

  it('reports each error of a failure on its own line', () => {
    new LoggerService().report('Load garden', {
      success: false,
      errors: [
        new AppError({ status: 404, message: 'Not found' }),
        new AppError({ message: 'No status' }),
      ],
    });

    expect(console.error).toHaveBeenCalledWith(
      'Operation failed: Load garden\nErrors: - 404: Not found\n- : No status',
    );
  });
});
