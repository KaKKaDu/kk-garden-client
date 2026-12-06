import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { PixelIconRepository } from '@/services/pixel-icon/pixel-icon.repository';

const fetchMock = jest.fn<typeof fetch>();
const savedFetch = global.fetch;
const svg = '<svg viewBox="0 0 8 8"></svg>';
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('PixelIconRepository', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => new Response(svg));
    global.fetch = fetchMock;
  });

  afterEach(() => {
    global.fetch = savedFetch;
  });

  it('loads the SVG markup of an icon', async () => {
    const result = await new PixelIconRepository().getMarkup('/logo.svg');

    expect(fetchMock).toHaveBeenCalledWith('/logo.svg');
    expect(result).toEqual({ success: true, data: { markup: svg } });
  });

  it('accepts markup with leading whitespace', async () => {
    fetchMock.mockResolvedValueOnce(new Response(`\n  ${svg}`));

    expect((await new PixelIconRepository().getMarkup('/logo.svg')).success).toBe(true);
  });

  it('asks the network once for the same icon, even at the same time', async () => {
    const repository = new PixelIconRepository();

    const [first, second] = await Promise.all([
      repository.getMarkup('/logo.svg'),
      repository.getMarkup('/logo.svg'),
    ]);
    await repository.getMarkup('/brush.svg');

    expect(first).toBe(second);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fails on an error status and tries again next time', async () => {
    fetchMock.mockResolvedValueOnce(new Response('missing', { status: 404 }));
    const repository = new PixelIconRepository();

    expect(messageOf(await repository.getMarkup('/logo.svg'))).toBe(
      'The pixel icon request failed (404).',
    );
    expect((await repository.getMarkup('/logo.svg')).success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('refuses a file that is not an SVG', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<html></html>'));

    expect(messageOf(await new PixelIconRepository().getMarkup('/gift.svg'))).toBe(
      'The pixel icon at /gift.svg is not an SVG document.',
    );
  });

  it('returns a network error instead of throwing', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));

    expect(messageOf(await new PixelIconRepository().getMarkup('/logo.svg'))).toBe('offline');
  });
});
