/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { LegalLinks } from '../LegalLinks/LegalLinks';

describe('LegalLinks', () => {
  it('links to the privacy policy', () => {
    render(<LegalLinks />);

    expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe(
      '/privacy',
    );
  });

  it('links to the terms of service', () => {
    render(<LegalLinks />);

    expect(screen.getByRole('link', { name: 'Terms of service' }).getAttribute('href')).toBe(
      '/terms',
    );
  });

  it('groups the links in a labelled navigation landmark', () => {
    render(<LegalLinks />);

    const navigation: HTMLElement = screen.getByRole('navigation', { name: 'Legal information' });

    expect(navigation.querySelectorAll('a')).toHaveLength(2);
  });

  it('hides the separator from screen readers', () => {
    const { container } = render(<LegalLinks />);

    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('·');
  });

  it('keeps the privacy policy first', () => {
    render(<LegalLinks />);

    const names: string[] = screen
      .getAllByRole('link')
      .map((link: HTMLElement) => link.textContent ?? '');

    expect(names).toEqual(['Privacy policy', 'Terms of service']);
  });
});
