import { describe, expect, it } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { getResultData } from '@/utils/result-data.utils';

describe('getResultData', () => {
  it('returns the data of a success', () => {
    const data = { id: 1 };

    expect(getResultData({ success: true, data }, 'fallback')).toBe(data);
  });

  it('throws the first error of a failure', () => {
    const first = new AppError({ status: 404, message: 'Not found' });
    const second = new AppError({ status: 500, message: 'Second' });

    expect(() => getResultData({ success: false, errors: [first, second] }, 'fallback')).toThrow(
      first,
    );
  });

  it('throws the fallback message for a failure without errors', () => {
    expect(() => getResultData({ success: false, errors: [] }, 'Could not load.')).toThrow(
      'Could not load.',
    );
  });

  it('throws the fallback message for a success without data', () => {
    expect(() => getResultData({ success: true }, 'No data.')).toThrow('No data.');
  });

  it('keeps empty objects as data', () => {
    expect(getResultData({ success: true, data: {} }, 'fallback')).toEqual({});
  });
});
