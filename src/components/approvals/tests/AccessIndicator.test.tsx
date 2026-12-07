/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { AccessIndicator } from '@/components/approvals/SearchSection/SearchResults/AccessIndicator/AccessIndicator';

describe('AccessIndicator', () => {
  it('is a focusable image named by its label', () => {
    render(
      <AccessIndicator direction="incoming" granted label="This person can access your garden." />,
    );

    const indicator = screen.getByRole('img', { name: 'This person can access your garden.' });
    expect(indicator.tabIndex).toBe(0);
  });

  it('looks different when access is not granted', () => {
    const { rerender } = render(<AccessIndicator direction="outgoing" granted label="access" />);
    const grantedClass = screen.getByRole('img').className;

    rerender(<AccessIndicator direction="outgoing" granted={false} label="access" />);

    expect(screen.getByRole('img').className).not.toBe(grantedClass);
  });

  it('uses different arrows and colours for the two directions', () => {
    const { rerender } = render(<AccessIndicator direction="incoming" granted label="access" />);
    const incoming = screen.getByRole('img').innerHTML;
    const incomingClass = screen.getByRole('img').className;

    rerender(<AccessIndicator direction="outgoing" granted label="access" />);

    expect(screen.getByRole('img').innerHTML).not.toBe(incoming);
    expect(screen.getByRole('img').className).not.toBe(incomingClass);
  });
});
