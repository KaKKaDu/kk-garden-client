/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { AuthGuardPending } from '@/components/auth/AuthGuardPending/AuthGuardPending';
import { authGuardPendingClassNames } from '@/components/auth/AuthGuardPending/auth-guard-pending.styles';

describe('AuthGuardPending', () => {
  it('shows a loading spinner', () => {
    render(<AuthGuardPending />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
  });

  it('uses its own wrapper and spinner classes', () => {
    const { container } = render(<AuthGuardPending />);

    expect(container.firstElementChild?.className).toBe(authGuardPendingClassNames.root);
    expect(screen.getByRole('status').getAttribute('class')).toContain(
      authGuardPendingClassNames.spinner.split(' ')[0],
    );
  });
});
