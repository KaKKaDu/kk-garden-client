/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { OwnershipCheckLoading } from '@/components/ownership/OwnershipCheckLoading/OwnershipCheckLoading';

describe('OwnershipCheckLoading', () => {
  it('announces the account check politely', () => {
    render(<OwnershipCheckLoading />);

    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Checking your account...');
    expect(status.getAttribute('aria-live')).toBe('polite');
  });

  it('hides the spinner from screen readers', () => {
    render(<OwnershipCheckLoading />);

    expect(screen.getByRole('status').querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
