/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { MobileMenuCloseButton } from '../MobileMenuCloseButton/MobileMenuCloseButton';

describe('MobileMenuCloseButton', () => {
  it('shows a labelled close button', () => {
    render(<MobileMenuCloseButton isMenuOpen onClose={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Close menu' })).toBeTruthy();
  });

  it('calls onClose when pressed', () => {
    const onClose = jest.fn();
    render(<MobileMenuCloseButton isMenuOpen onClose={onClose} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('makes the button unreachable while the menu is closed', () => {
    const { container } = render(<MobileMenuCloseButton isMenuOpen={false} onClose={jest.fn()} />);

    expect(container.firstElementChild?.hasAttribute('inert')).toBe(true);
  });

  it('makes the button reachable while the menu is open', () => {
    const { container } = render(<MobileMenuCloseButton isMenuOpen onClose={jest.fn()} />);

    expect(container.firstElementChild?.hasAttribute('inert')).toBe(false);
  });

  it('hides the cross icon from screen readers', () => {
    render(<MobileMenuCloseButton isMenuOpen onClose={jest.fn()} />);

    expect(screen.getByRole('button').querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });
});
