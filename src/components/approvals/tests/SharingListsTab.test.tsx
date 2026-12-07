/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenShareListResponse } from '@kk-garden/shared/schemas';
import { listPage, ok } from './approvals-fixtures';

type ActionResult = { success: boolean; data?: { success: boolean } };
type TabState = {
  requests: GardenShareListResponse | null;
  grants: GardenShareListResponse | null;
  isRefreshing: boolean;
  isLoadingMore: 'requests' | 'grants' | null;
  activeActionKey: string | null;
  error: string | null;
  reloadLists: () => Promise<void>;
  loadMore: (kind: string) => Promise<void>;
  runAction: (key: string, action: () => Promise<ActionResult>) => Promise<void>;
};
let tab: TabState;
const service = {
  declineRequest: jest.fn<(id: string) => Promise<ActionResult>>(async () => ok({ success: true })),
  acceptRequest: jest.fn<(id: string) => Promise<ActionResult>>(async () => ok({ success: true })),
  cancelRequest: jest.fn<(id: string) => Promise<ActionResult>>(async () => ok({ success: true })),
  revokeGrant: jest.fn<(id: string) => Promise<ActionResult>>(async () => ok({ success: true })),
};
jest.unstable_mockModule(
  '@/components/approvals/SharingListsTab/use-sharing-lists-tab/use-sharing-lists-tab',
  () => ({ useSharingListsTab: () => tab }),
);
jest.unstable_mockModule('@/services/garden-sharing/garden-sharing.container', () => ({
  getGardenSharingService: () => service,
}));

const { SharingListsTab } = await import('@/components/approvals/SharingListsTab/SharingListsTab');

const click = async (name: string) => {
  await act(async () => fireEvent.click(screen.getByRole('button', { name })));
};

describe('SharingListsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    tab = {
      requests: listPage(['r-1']),
      grants: listPage(['g-1']),
      isRefreshing: false,
      isLoadingMore: null,
      activeActionKey: null,
      error: null,
      reloadLists: jest.fn(async () => undefined),
      loadMore: jest.fn(async () => undefined),
      runAction: jest.fn(async (_key: string, action: () => Promise<ActionResult>) => {
        await action();
      }),
    };
  });

  it('shows a loading state before the first lists arrive', () => {
    tab = { ...tab, requests: null, grants: null, isRefreshing: true };

    render(<SharingListsTab scope="my-viewers" />);

    expect(screen.getByRole('status').textContent).toBe('Loading sharing lists...');
    expect(screen.getByRole('button', { name: 'Reloading' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('lets the owner reject and accept applications and revoke viewers', async () => {
    render(<SharingListsTab scope="my-viewers" />);

    expect(screen.getByRole('region', { name: 'My viewers' })).toBeTruthy();
    await click('Reject access application');
    await click('Accept access application');
    await click('Revoke garden access');

    expect(tab.runAction).toHaveBeenNthCalledWith(1, 'request:r-1:reject', expect.any(Function));
    expect(service.declineRequest).toHaveBeenCalledWith('r-1');
    expect(service.acceptRequest).toHaveBeenCalledWith('r-1');
    expect(tab.runAction).toHaveBeenNthCalledWith(3, 'grant:g-1:revoke', expect.any(Function));
    expect(service.revokeGrant).toHaveBeenCalledWith('g-1');
  });

  it('lets a viewer cancel requests and open shared gardens', async () => {
    const { container } = render(<SharingListsTab scope="accessible-gardens" />);

    expect(screen.getByRole('region', { name: 'Gardens you can access' })).toBeTruthy();
    await click('Cancel access request');

    expect(service.cancelRequest).toHaveBeenCalledWith('r-1');
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/view/g-1');
    expect(screen.queryByRole('button', { name: 'Revoke garden access' })).toBeNull();
  });

  it('shows counts, with "+" when more pages exist, and loads more', async () => {
    tab = { ...tab, requests: listPage(['r-1', 'r-2'], 1, true) };
    render(<SharingListsTab scope="accessible-gardens" />);

    expect(screen.getByRole('heading', { name: /^Pending requests/ }).textContent).toBe(
      'Pending requests2+',
    );
    expect(screen.getByRole('heading', { name: /^Shared gardens/ }).textContent).toBe(
      'Shared gardens1',
    );
    expect(screen.queryByRole('button', { name: 'Load more shared gardens' })).toBeNull();
    await click('Load more pending requests');

    expect(tab.loadMore).toHaveBeenCalledWith('requests');
  });

  it('shows empty texts for both scopes', () => {
    tab = { ...tab, requests: listPage([]), grants: listPage([]) };
    const { rerender } = render(<SharingListsTab scope="my-viewers" />);
    expect(screen.getByText('There are no pending applications for your garden.')).toBeTruthy();
    expect(screen.getByText('People with access to your garden will appear here.')).toBeTruthy();

    rerender(<SharingListsTab scope="accessible-gardens" />);
    expect(screen.getByText('You have no outgoing requests waiting for approval.')).toBeTruthy();
    expect(screen.getByText('Gardens shared with you will appear here.')).toBeTruthy();
  });

  it('shows an error and reloads on request', async () => {
    tab = { ...tab, error: 'Could not load garden sharing lists.' };
    render(<SharingListsTab scope="my-viewers" />);

    expect(screen.getByRole('alert').textContent).toBe('Could not load garden sharing lists.');
    await click('Reload');

    expect(tab.reloadLists).toHaveBeenCalledTimes(1);
  });

  it('blocks actions and reload while an action runs', async () => {
    tab = { ...tab, activeActionKey: 'request:r-1:accept' };
    render(<SharingListsTab scope="my-viewers" />);

    for (const name of ['Reject access application', 'Revoke garden access', 'Reload']) {
      expect(screen.getByRole('button', { name }).getAttribute('aria-disabled')).toBe('true');
    }
    await click('Reload');
    expect(tab.reloadLists).not.toHaveBeenCalled();
  });
});
