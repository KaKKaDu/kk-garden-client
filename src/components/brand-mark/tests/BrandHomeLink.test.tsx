/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: (props: { size: string; interactive?: boolean }) => (
    <span data-interactive={String(props.interactive)} data-size={props.size} />
  ),
}));

const { BrandHomeLink } = await import('@/components/brand-mark/BrandHomeLink/BrandHomeLink');

describe('BrandHomeLink', () => {
  it('links the brand name to the home page', () => {
    render(<BrandHomeLink />);

    expect(screen.getByRole('link', { name: '2k-garden' }).getAttribute('href')).toBe('/');
  });

  it('gives the brand mark the hover effect of the menu buttons', () => {
    render(<BrandHomeLink />);

    expect(document.querySelector('[data-interactive="true"]')).toBeTruthy();
  });

  it('shows the medium brand mark inside the link', () => {
    render(<BrandHomeLink />);

    expect(
      screen.getByRole('link', { name: '2k-garden' }).querySelector('[data-size="medium"]'),
    ).toBeTruthy();
  });
});
