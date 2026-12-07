/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';
import { fail, lookupCode, ok, ownLookupCode, profileCard } from './approvals-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const service = {
  lookupProfileCard: jest.fn<(code: string) => Promise<AnyResult>>(),
  createRequest: jest.fn<(code: string) => Promise<AnyResult>>(),
};
jest.unstable_mockModule('@/services/garden-sharing/garden-sharing.container', () => ({
  getGardenSharingService: () => service,
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { useSearchSection } =
  await import('@/components/approvals/SearchSection/use-search-section/use-search-section');

const typeCode = async (
  result: { current: { handleLookupCodeChange: (code: string) => void } },
  code: string,
) => {
  await act(async () => result.current.handleLookupCodeChange(code));
};
const waitDebounce = async () => {
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
};

describe('useSearchSection', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    useProfileStore.setState({ profile: { lookupCode: ownLookupCode } as ProfileOwnerResponse });
    service.lookupProfileCard.mockResolvedValue(ok(profileCard()));
    service.createRequest.mockResolvedValue(ok({ requestId: 'r-1' }));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts empty without a search', () => {
    const { result } = renderHook(() => useSearchSection());

    expect(result.current).toMatchObject({
      lookupCode: '',
      hasLookupInput: false,
      isSearchPending: false,
      profileCard: null,
      isRequestActionVisible: false,
    });
  });

  it('does not search or complain while the code is incomplete', async () => {
    const { result } = renderHook(() => useSearchSection());

    await typeCode(result, 'ABCD');
    await waitDebounce();

    expect(result.current.lookupCodeError).toBeNull();
    expect(service.lookupProfileCard).not.toHaveBeenCalled();
  });

  it('shows an error for a complete but invalid code', async () => {
    const { result } = renderHook(() => useSearchSection());

    await typeCode(result, 'ABCDEFGHIJKLMNOP');

    expect(result.current.lookupCodeError).not.toBeNull();
    expect(result.current.isSearchPending).toBe(false);
  });

  it('searches a valid code after a short pause', async () => {
    const { result } = renderHook(() => useSearchSection());

    await typeCode(result, lookupCode);
    expect(result.current.isSearchPending).toBe(true);
    expect(service.lookupProfileCard).not.toHaveBeenCalled();
    await waitDebounce();

    expect(service.lookupProfileCard).toHaveBeenCalledWith(lookupCode);
    expect(result.current.profileCard).toEqual(profileCard());
    expect(result.current).toMatchObject({
      isRequestActionVisible: true,
      requestButtonIcon: 'send',
    });
  });

  it('shows a lookup error', async () => {
    service.lookupProfileCard.mockResolvedValue(fail('No profile with that code', 404));
    const { result } = renderHook(() => useSearchSection());

    await typeCode(result, lookupCode);
    await waitDebounce();

    expect(result.current.lookupError).toBe('No profile with that code');
    expect(result.current.isSearchPending).toBe(false);
  });

  it('recognises your own code and hides the request action', async () => {
    const { result } = renderHook(() => useSearchSection());

    await typeCode(result, ownLookupCode);
    await waitDebounce();

    expect(result.current.isSelfLookup).toBe(true);
    expect(result.current.isRequestActionVisible).toBe(false);
  });

  it('sends a request and marks it as pending', async () => {
    const { result } = renderHook(() => useSearchSection());
    await typeCode(result, lookupCode);
    await waitDebounce();

    await act(() => result.current.handleRequestAccess());

    expect(service.createRequest).toHaveBeenCalledWith(lookupCode);
    expect(result.current).toMatchObject({
      requestFeedback: { kind: 'success', lookupCode },
      requestButtonLabel: 'Your garden access request was sent.',
      requestButtonIcon: 'check',
      isRequestActionDisabled: true,
    });
    expect(result.current.profileCard?.requesterHasPendingRequestToTarget).toBe(true);
  });

  it('refuses a request before a search, and shows a failed request', async () => {
    const { result } = renderHook(() => useSearchSection());
    await act(() => result.current.handleRequestAccess());
    expect(service.createRequest).not.toHaveBeenCalled();

    service.createRequest.mockResolvedValue(fail('Too many requests', 429));
    await typeCode(result, lookupCode);
    await waitDebounce();
    await act(() => result.current.handleRequestAccess());

    expect(result.current.requestFeedback).toEqual({
      kind: 'error',
      lookupCode,
      message: 'Too many requests',
    });
    expect(result.current.isRequestActionDisabled).toBe(false);
  });
});
