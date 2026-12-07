/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react';

let user: { id: string } | null = { id: 'user-1' };
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => ({ user }) }));

const { useOwnershipStore } = await import('@/features/ownership/store/ownership.store');
const { OwnershipStatusOnly } =
  await import('@/components/ownership/OwnershipStatusOnly/OwnershipStatusOnly');

const renderFor = (status: 'assigned' | 'not-assigned' | 'idle') =>
  render(
    <OwnershipStatusOnly status={status}>
      <p>content</p>
    </OwnershipStatusOnly>,
  );

describe('OwnershipStatusOnly', () => {
  beforeEach(() => {
    user = { id: 'user-1' };
    useOwnershipStore.setState({ status: 'assigned', userId: 'user-1' });
  });

  it('shows the content for the matching status and user', () => {
    renderFor('assigned');

    expect(screen.getByText('content')).toBeTruthy();
  });

  it('hides the content for another status', () => {
    renderFor('not-assigned');

    expect(screen.queryByText('content')).toBeNull();
  });

  it('hides the content when the stored status belongs to another user', () => {
    user = { id: 'user-2' };

    renderFor('assigned');

    expect(screen.queryByText('content')).toBeNull();
  });

  it('hides the idle content while signed out', () => {
    user = null;
    useOwnershipStore.setState({ status: 'idle', userId: null });

    renderFor('idle');

    expect(screen.queryByText('content')).toBeNull();
  });

  it('follows status changes', async () => {
    renderFor('not-assigned');

    await act(async () => useOwnershipStore.setState({ status: 'not-assigned' }));

    expect(screen.getByText('content')).toBeTruthy();
  });
});
