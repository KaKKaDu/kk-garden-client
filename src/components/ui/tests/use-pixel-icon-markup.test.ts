/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';

type Result = { success: boolean; data?: { markup: string }; errors?: Error[] };
const getMarkup = jest.fn<(path: string) => Promise<Result>>();
const report = jest.fn<(context: string, data: unknown) => void>();

jest.unstable_mockModule('@/services/pixel-icon/pixel-icon.container', () => ({
  getPixelIconService: () => ({ getMarkup }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { usePixelIconMarkup } =
  await import('@/components/header/ProjectStyleMenuIcon/use-pixel-icon-markup');

const markupFor = (path: string): string => `<svg data-path="${path}"></svg>`;

describe('usePixelIconMarkup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getMarkup.mockImplementation(async (path) => ({
      success: true,
      data: { markup: markupFor(path) },
    }));
  });

  it('returns null until the icon has loaded', async () => {
    const { result } = renderHook(() => usePixelIconMarkup('logo'));

    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe(markupFor('/logo.svg')));
  });

  it('loads the file of the named icon', async () => {
    renderHook(() => usePixelIconMarkup('brush'));

    await waitFor(() => expect(getMarkup).toHaveBeenCalledWith('/brush.svg'));
  });

  it('never shows the old icon after the name changes', async () => {
    const { result, rerender } = renderHook(({ name }) => usePixelIconMarkup(name), {
      initialProps: { name: 'logo' as 'logo' | 'gift' },
    });
    await waitFor(() => expect(result.current).toBe(markupFor('/logo.svg')));

    rerender({ name: 'gift' });

    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe(markupFor('/gift.svg')));
  });

  it('logs a failed load and keeps returning null', async () => {
    const failure = { success: false, errors: [new Error('offline')] };
    getMarkup.mockResolvedValue(failure);
    const { result } = renderHook(() => usePixelIconMarkup('logo'));

    await waitFor(() => expect(report).toHaveBeenCalledWith('pixelIcon.getMarkup', failure));
    expect(result.current).toBeNull();
  });

  it('ignores a result that arrives after unmount', async () => {
    let finish: (value: Result) => void = () => undefined;
    getMarkup.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { unmount } = renderHook(() => usePixelIconMarkup('logo'));

    unmount();
    await act(async () => finish({ success: false, errors: [new Error('late')] }));

    expect(report).not.toHaveBeenCalled();
  });
});
