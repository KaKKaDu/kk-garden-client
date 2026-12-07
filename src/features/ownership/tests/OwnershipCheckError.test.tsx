/** @jest-environment jsdom */
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { OwnershipCheckError } from '@/components/ownership/OwnershipCheckError/OwnershipCheckError';
import { useOwnershipStore } from '@/features/ownership/store/ownership.store';

describe('OwnershipCheckError', () => {
  beforeEach(() => {
    useOwnershipStore.setState({ status: 'error', userId: 'user-1', checkRequest: 0 });
  });

  it('shows the stored error', () => {
    useOwnershipStore.setState({ error: 'Could not check account ownership.' });

    render(<OwnershipCheckError />);

    expect(screen.getByRole('alert').textContent).toContain('Could not check account ownership.');
  });

  it('asks for a new check from the retry button', async () => {
    render(<OwnershipCheckError />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));

    expect(useOwnershipStore.getState().checkRequest).toBe(1);
  });

  it('shows the latest error', async () => {
    useOwnershipStore.setState({ error: 'First' });
    render(<OwnershipCheckError />);

    await act(async () => useOwnershipStore.setState({ error: 'Second' }));

    expect(screen.getByRole('alert').textContent).toContain('Second');
  });
});
