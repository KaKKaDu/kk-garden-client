/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';

const loggerError = jest.fn();
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ error: loggerError }),
}));

const { useCopyLookupCode } =
  await import('@/features/profile/hooks/use-copy-lookup-code/use-copy-lookup-code');

const writeText = jest.fn<(text: string) => Promise<void>>();

describe('useCopyLookupCode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts with no status', () => {
    expect(renderHook(() => useCopyLookupCode('ABC')).result.current.status).toBeNull();
  });

  it('copies the code and reports it as copied', async () => {
    const { result } = renderHook(() => useCopyLookupCode('ABC'));

    await act(() => result.current.copyLookupCode());

    expect(writeText).toHaveBeenCalledWith('ABC');
    expect(result.current.status).toBe('copied');
  });

  it('clears the copied status after two seconds', async () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useCopyLookupCode('ABC'));
    await act(() => result.current.copyLookupCode());

    act(() => jest.advanceTimersByTime(1_999));
    expect(result.current.status).toBe('copied');
    act(() => jest.advanceTimersByTime(1));
    expect(result.current.status).toBeNull();
  });

  it('does nothing without a code', async () => {
    const { result } = renderHook(() => useCopyLookupCode(null));

    await act(() => result.current.copyLookupCode());

    expect(writeText).not.toHaveBeenCalled();
    expect(result.current.status).toBeNull();
  });

  it('reports and logs a clipboard failure', async () => {
    writeText.mockRejectedValue(new Error('Permission denied'));
    const { result } = renderHook(() => useCopyLookupCode('ABC'));

    await act(() => result.current.copyLookupCode());

    expect(result.current.status).toBe('error');
    expect(loggerError).toHaveBeenCalledWith('profile.copyLookupCode: Permission denied');
  });

  it('logs a fallback message for a thrown value that is not an error', async () => {
    writeText.mockRejectedValue('blocked');
    const { result } = renderHook(() => useCopyLookupCode('ABC'));

    await act(() => result.current.copyLookupCode());

    expect(loggerError).toHaveBeenCalledWith('profile.copyLookupCode: Clipboard write failed.');
  });

  it('keeps the same result while nothing changes', () => {
    const { result, rerender } = renderHook(() => useCopyLookupCode('ABC'));
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});
