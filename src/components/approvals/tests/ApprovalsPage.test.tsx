/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/approvals/SearchSection/SearchSection', () => ({
  SearchSection: () => <p>search section</p>,
}));
jest.unstable_mockModule('@/components/approvals/SharingListsTab/SharingListsTab', () => ({
  SharingListsTab: ({ scope }: { scope: string }) => <p>list {scope}</p>,
}));

const { ApprovalsPage } = await import('@/components/approvals/ApprovalsPage/ApprovalsPage');

describe('ApprovalsPage', () => {
  it('has three labelled tabs', () => {
    render(<ApprovalsPage />);

    expect(screen.getByRole('tablist', { name: 'Garden access sections' })).toBeTruthy();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Find by code',
      'Shared with me',
      'My viewers',
    ]);
  });

  it('opens on the search tab', () => {
    render(<ApprovalsPage />);

    expect(screen.getByRole('tab', { name: 'Find by code' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByText('search section')).toBeTruthy();
  });

  it('shows the gardens shared with me', async () => {
    render(<ApprovalsPage />);

    await act(async () => fireEvent.click(screen.getByRole('tab', { name: 'Shared with me' })));

    expect(screen.getByText('list accessible-gardens')).toBeTruthy();
  });

  it('shows my viewers', async () => {
    render(<ApprovalsPage />);

    await act(async () => fireEvent.click(screen.getByRole('tab', { name: 'My viewers' })));

    expect(screen.getByText('list my-viewers')).toBeTruthy();
  });
});
