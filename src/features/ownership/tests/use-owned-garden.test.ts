/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { constants, fail, garden, gardenResponse, ok } from './ownership-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const getOwnedGarden = jest.fn<() => Promise<AnyResult>>();
const report = jest.fn();
jest.unstable_mockModule('@/services/owned-garden/owned-garden.container', () => ({
  getOwnedGardenService: () => ({ getOwnedGarden }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useOwnedGarden } =
  await import('@/components/ownership/AssignedGardenView/use-owned-garden/use-owned-garden');

const renderLoaded = async () => {
  const view = renderHook(() => useOwnedGarden());
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
};

describe('useOwnedGarden', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getOwnedGarden.mockResolvedValue(ok(gardenResponse([garden()])));
  });

  it('loads the owned garden and its constants', async () => {
    const { result } = await renderLoaded();

    expect(result.current.garden).toEqual(garden());
    expect(result.current.constants).toEqual(constants);
    expect(result.current.error).toBeNull();
  });

  it('loads once on mount', async () => {
    const { rerender } = await renderLoaded();

    rerender();

    expect(getOwnedGarden).toHaveBeenCalledTimes(1);
  });

  it('refuses an answer without exactly one garden', async () => {
    getOwnedGarden.mockResolvedValueOnce(ok(gardenResponse([])));
    const first = await renderLoaded();
    expect(first.result.current.error).toBe(
      'The garden response did not contain exactly one garden.',
    );

    getOwnedGarden.mockResolvedValueOnce(ok(gardenResponse([garden('a'), garden('b')])));
    const second = await renderLoaded();
    expect(second.result.current.garden).toBeNull();
  });

  it('shows and logs a failed load', async () => {
    getOwnedGarden.mockResolvedValue(fail('No garden', 404));

    const { result } = await renderLoaded();

    expect(result.current.error).toBe('No garden');
    expect(report).toHaveBeenCalledWith('ownership.loadGarden', expect.anything());
  });

  it('uses the fallback message for a failure without errors', async () => {
    getOwnedGarden.mockResolvedValue({ success: false, errors: [] });

    const { result } = await renderLoaded();

    expect(result.current.error).toBe('Could not load your garden. Please try again.');
  });

  it('retries after a failure', async () => {
    getOwnedGarden.mockResolvedValueOnce(fail('Server down'));
    const { result } = await renderLoaded();

    await act(() => result.current.retry());

    expect(result.current.error).toBeNull();
    expect(result.current.garden).toEqual(garden());
  });
});
