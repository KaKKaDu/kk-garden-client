/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { SearchResults } from '@/components/approvals/SearchSection/SearchResults/SearchResults';
import { profileCard } from './approvals-fixtures';

type Props = Parameters<typeof SearchResults>[0];
const renderResults = (props: Partial<Props> = {}) =>
  render(
    <SearchResults
      error={null}
      hasLookupInput={false}
      isSearching={false}
      isSelf={false}
      profile={null}
      requestAction={(<button type="button">request</button>) as ReactNode}
      requestFeedback={null}
      {...props}
    />,
  );

describe('SearchResults', () => {
  it('prompts for a code, then for a complete code', () => {
    const { rerender } = renderResults();
    expect(screen.getByText('Enter a lookup code to find a person.')).toBeTruthy();

    rerender(
      <SearchResults
        error={null}
        hasLookupInput
        isSearching={false}
        isSelf={false}
        profile={null}
        requestAction={null}
        requestFeedback={null}
      />,
    );
    expect(screen.getByText('Enter a valid 16-character lookup code to search.')).toBeTruthy();
  });

  it('shows the searching state', () => {
    renderResults({ isSearching: true, hasLookupInput: true });

    expect(screen.getByRole('status').textContent).toBe('Searching profiles...');
    expect(screen.queryByText(/Enter a/)).toBeNull();
  });

  it('shows a lookup error', () => {
    renderResults({ error: 'No profile with that code' });

    expect(screen.getByRole('alert').textContent).toBe('No profile with that code');
  });

  it('shows a found person with both access directions and the request action', () => {
    renderResults({ profile: profileCard({ targetHasAccessToRequesterGarden: true }) });

    expect(screen.getByRole('heading').textContent).toBe('Ivy Owner');
    expect(screen.getByRole('img', { name: 'This person can access your garden.' })).toBeTruthy();
    expect(
      screen.getByRole('img', { name: "You cannot access this person's garden." }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'request' })).toBeTruthy();
  });

  it('marks your own card with "You" and no action or indicators', () => {
    renderResults({ profile: profileCard(), isSelf: true });

    expect(screen.getByText('You')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('shows a failed request but not a successful one', () => {
    const { rerender } = renderResults({
      profile: profileCard(),
      requestFeedback: { kind: 'error', lookupCode: 'X', message: 'Too many requests' },
    });
    expect(screen.getByRole('alert').textContent).toBe('Too many requests');

    rerender(
      <SearchResults
        error={null}
        hasLookupInput
        isSearching={false}
        isSelf={false}
        profile={profileCard()}
        requestAction={null}
        requestFeedback={{ kind: 'success', lookupCode: 'X' }}
      />,
    );
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
