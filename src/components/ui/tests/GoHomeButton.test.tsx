/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { GoHomeButton } from '@/components/navigation/GoHomeButton/GoHomeButton';

const renderLink = (props: Parameters<typeof GoHomeButton>[0] = {}): HTMLAnchorElement => {
  const { container } = render(<GoHomeButton {...props} />);
  return container.querySelector('a') as HTMLAnchorElement;
};

describe('GoHomeButton', () => {
  it('renders an anchor to the home page with its label', () => {
    const link = renderLink();

    expect(link.getAttribute('href')).toBe('/');
    expect(link.textContent).toBe('Go to home');
  });

  // Known issue: Base UI adds role="button" to the anchor, so screen readers announce a button.
  it.failing('is announced as a link', () => {
    render(<GoHomeButton />);

    expect(screen.getByRole('link', { name: 'Go to home' })).toBeTruthy();
  });

  it('keeps the button look on the link', () => {
    const link = renderLink();

    expect(link.getAttribute('data-slot')).toBe('button');
    expect(link.className).toContain('h-9');
  });

  it('is centred with default spacing by default', () => {
    const classes = renderLink().className.split(' ');

    expect(classes).toContain('mx-auto');
    expect(classes).toContain('mt-6');
  });

  it('can be left aligned and compact', () => {
    const classes = renderLink({ align: 'left', spacing: 'compact' }).className.split(' ');

    expect(classes).toContain('mx-0');
    expect(classes).toContain('mt-3');
  });

  it('hides the arrow icon from screen readers', () => {
    expect(renderLink().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
