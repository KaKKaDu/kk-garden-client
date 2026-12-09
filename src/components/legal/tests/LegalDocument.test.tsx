/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import type { LegalDocumentSection } from '@/features/legal/types/legal-document.types';

jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: ({ size }: { size: string }) => <span data-testid={`brand-${size}`} />,
}));

const { LegalDocument } = await import('../LegalDocument/LegalDocument');
const { legalContact } = await import('@/features/legal/constants/legal-contact.constants');

const sections: LegalDocumentSection[] = [
  { heading: 'First part', paragraphs: ['Opening paragraph.', 'Second paragraph.'] },
  { heading: 'Second part', paragraphs: [], items: ['First item', 'Second item'] },
];

const renderDocument = () =>
  render(<LegalDocument intro="Short introduction." sections={sections} title="Test policy" />);

describe('LegalDocument', () => {
  it('shows the title as the only level one heading with the intro', () => {
    renderDocument();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Test policy' })).toBeTruthy();
    expect(screen.getByText('Short introduction.')).toBeTruthy();
  });

  it('shows the last updated date', () => {
    renderDocument();

    expect(screen.getByText(`Last updated: ${legalContact.lastUpdated}`)).toBeTruthy();
  });

  it('renders every section heading and paragraph in order', () => {
    renderDocument();

    const headings: string[] = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading: HTMLElement) => heading.textContent ?? '');

    expect(headings).toEqual(['First part', 'Second part']);
    expect(screen.getByText('Opening paragraph.')).toBeTruthy();
    expect(screen.getByText('Second paragraph.')).toBeTruthy();
  });

  it('renders items as a list only for sections that have them', () => {
    renderDocument();

    expect(screen.getAllByRole('list')).toHaveLength(1);
    expect(screen.getAllByRole('listitem').map((item: HTMLElement) => item.textContent)).toEqual([
      'First item',
      'Second item',
    ]);
  });

  it('offers the contact email as a mail link', () => {
    renderDocument();

    expect(screen.getByRole('link', { name: legalContact.email }).getAttribute('href')).toBe(
      `mailto:${legalContact.email}`,
    );
  });

  it('links the brand back to the home page', () => {
    renderDocument();

    const brandLink: HTMLElement = screen.getByRole('link', { name: '2k-garden' });

    expect(brandLink.getAttribute('href')).toBe('/');
    expect(screen.getByTestId('brand-medium')).toBeTruthy();
  });

  it('ends with the links to both legal pages', () => {
    renderDocument();

    expect(screen.getByRole('navigation', { name: 'About and legal information' })).toBeTruthy();
  });
});
