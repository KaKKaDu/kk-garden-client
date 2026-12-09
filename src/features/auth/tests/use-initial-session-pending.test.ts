/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react';

const { useInitialSessionPending } =
  await import('@/features/auth/hooks/use-initial-session-pending');

describe('useInitialSessionPending', () => {
  it('is pending while the first session check runs', () => {
    const { result } = renderHook(() => useInitialSessionPending(true));

    expect(result.current).toBe(true);
  });

  it('is not pending when the session is already known', () => {
    const { result } = renderHook(() => useInitialSessionPending(false));

    expect(result.current).toBe(false);
  });

  it('ignores later checks, such as the refetch when the tab gets focus again', () => {
    const { result, rerender } = renderHook(
      ({ isPending }: { isPending: boolean }) => useInitialSessionPending(isPending),
      { initialProps: { isPending: true } },
    );

    rerender({ isPending: false });
    expect(result.current).toBe(false);
    rerender({ isPending: true });

    expect(result.current).toBe(false);
  });
});
