/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { LegalLinks } from '../LegalLinks/LegalLinks';

describe('LegalLinks', () => {
  it('links to the about page', () => {
    render(<LegalLinks />);

    expect(screen.getByRole('link', { name: 'About 2k-garden' }).getAttribute('href')).toBe(
      '/about',
    );
  });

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

    const navigation: HTMLElement = screen.getByRole('navigation', {
      name: 'About and legal information',
    });

    expect(navigation.querySelectorAll('a')).toHaveLength(3);
  });

  it('hides the separators from screen readers', () => {
    const { container } = render(<LegalLinks />);

    const separators: string[] = Array.from(container.querySelectorAll('[aria-hidden="true"]')).map(
      (separator: Element) => separator.textContent ?? '',
    );

    expect(separators).toEqual(['·', '·']);
  });

  it('keeps the about page first and the terms last', () => {
    render(<LegalLinks />);

    const names: string[] = screen
      .getAllByRole('link')
      .map((link: HTMLElement) => link.textContent ?? '');

    expect(names).toEqual(['About 2k-garden', 'Privacy policy', 'Terms of service']);
  });
});
