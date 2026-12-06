import { describe, expect, it, jest } from '@jest/globals';
import { PixelIconService } from '@/services/pixel-icon/pixel-icon.service';

describe('PixelIconService', () => {
  it('passes the path to the repository and returns its result', async () => {
    const result = { success: true, data: { markup: '<svg></svg>' } };
    const getMarkup = jest.fn<(path: string) => Promise<typeof result>>(async () => result);

    const service = new PixelIconService({ getMarkup } as never);

    expect(await service.getMarkup('/logo.svg')).toBe(result);
    expect(getMarkup).toHaveBeenCalledWith('/logo.svg');
  });

  it('passes a failure on unchanged', async () => {
    const failure = { success: false, errors: [new Error('offline')] };
    const service = new PixelIconService({ getMarkup: async () => failure } as never);

    expect(await service.getMarkup('/gift.svg')).toBe(failure);
  });
});
