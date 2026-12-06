/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { Spinner } from '@/components/ui/spinner';

describe('Spinner', () => {
  it('is announced as loading', () => {
    render(<Spinner />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
  });

  it('spins at the small size by default', () => {
    render(<Spinner />);
    const classes = screen.getByRole('status').getAttribute('class') ?? '';

    expect(classes).toContain('animate-spin');
    expect(classes).toContain('size-4');
  });

  it('lets a given size class win', () => {
    render(<Spinner className="size-8" />);
    const classes = (screen.getByRole('status').getAttribute('class') ?? '').split(' ');

    expect(classes).toContain('size-8');
    expect(classes).not.toContain('size-4');
  });

  it('can be hidden from screen readers', () => {
    const { container } = render(<Spinner aria-hidden="true" />);

    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('svg')?.getAttribute('data-slot')).toBe('spinner');
  });
});
