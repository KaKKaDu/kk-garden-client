/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenShareLookupResponse } from '@kk-garden/shared/schemas';
import { profileCard } from './approvals-fixtures';

type SearchState = {
  lookupCode: string;
  lookupCodeError: string | null;
  profileCard: GardenShareLookupResponse | null;
  lookupError: string | null;
  isSearchPending: boolean;
  isSelfLookup: boolean;
  hasLookupInput: boolean;
  requestFeedback: null;
  requestButtonLabel: string;
  requestButtonIcon: 'spinner' | 'check' | 'clock' | 'send';
  isRequestActionDisabled: boolean;
  isRequestActionVisible: boolean;
  handleLookupCodeChange: (code: string) => void;
  handleRequestAccess: () => Promise<void>;
};
let search: SearchState;
jest.unstable_mockModule(
  '@/components/approvals/SearchSection/use-search-section/use-search-section',
  () => ({ useSearchSection: () => search }),
);

const { SearchSection } = await import('@/components/approvals/SearchSection/SearchSection');

describe('SearchSection', () => {
  beforeEach(() => {
    search = {
      lookupCode: '',
      lookupCodeError: null,
      profileCard: null,
      lookupError: null,
      isSearchPending: false,
      isSelfLookup: false,
      hasLookupInput: false,
      requestFeedback: null,
      requestButtonLabel: 'Request garden access',
      requestButtonIcon: 'send',
      isRequestActionDisabled: false,
      isRequestActionVisible: false,
      handleLookupCodeChange: jest.fn(),
      handleRequestAccess: jest.fn(async () => undefined),
    };
  });

  it('shows the search bar and results', () => {
    render(<SearchSection />);

    expect(screen.getByRole('region', { name: 'Find a garden owner' })).toBeTruthy();
    expect(screen.getByRole('search')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Lookup results' })).toBeTruthy();
  });

  it('passes typed codes to the hook', () => {
    render(<SearchSection />);

    fireEvent.change(screen.getByLabelText('Lookup code'), { target: { value: 'abc' } });

    expect(search.handleLookupCodeChange).toHaveBeenCalledWith('ABC');
  });

  it('sends a request from the request button', async () => {
    search = { ...search, profileCard: profileCard(), isRequestActionVisible: true };
    render(<SearchSection />);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Request garden access' })),
    );

    expect(search.handleRequestAccess).toHaveBeenCalledTimes(1);
  });

  it('shows the button state from the hook', () => {
    search = {
      ...search,
      profileCard: profileCard({ requesterHasPendingRequestToTarget: true }),
      isRequestActionVisible: true,
      isRequestActionDisabled: true,
      requestButtonLabel: 'Your garden access request is pending.',
      requestButtonIcon: 'clock',
    };

    render(<SearchSection />);

    const button = screen.getByRole('button', { name: 'Your garden access request is pending.' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
  });

  it('has no request button when the hook hides it', () => {
    search = { ...search, profileCard: profileCard(), isSelfLookup: true };

    render(<SearchSection />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
