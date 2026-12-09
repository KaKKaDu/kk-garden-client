/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: () => <span />,
}));

const { TermsOfServiceView } = await import('../TermsOfServiceView/TermsOfServiceView');
const { termsOfServiceViewTexts: texts } = await import('../TermsOfServiceView/texts');
const { legalContact } = await import('@/features/legal/constants/legal-contact.constants');

describe('TermsOfServiceView', () => {
  it('shows its title and intro', () => {
    render(<TermsOfServiceView />);

    expect(screen.getByRole('heading', { level: 1, name: 'Terms of service' })).toBeTruthy();
    expect(screen.getByText(texts.intro)).toBeTruthy();
  });

  it('renders one heading for every section, in the order of the texts', () => {
    render(<TermsOfServiceView />);

    const headings: string[] = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading: HTMLElement) => heading.textContent ?? '');

    expect(headings).toEqual(Object.values(texts.sections).map((section) => section.heading));
  });

  it('names the operator in the intro', () => {
    expect(texts.intro).toContain(legalContact.operatorName);
  });

  it('gives every section some content', () => {
    for (const section of Object.values(texts.sections)) {
      const itemCount: number = 'items' in section ? section.items.length : 0;

      expect(section.paragraphs.length + itemCount).toBeGreaterThan(0);
    }
  });

  it('uses unique section headings', () => {
    const headings: string[] = Object.values(texts.sections).map((section) => section.heading);

    expect(new Set(headings).size).toBe(headings.length);
  });

  it('says that no real money is charged', () => {
    render(<TermsOfServiceView />);

    expect(screen.getByText(/No real money is charged/)).toBeTruthy();
  });

  it('applies the law of the operator country', () => {
    render(<TermsOfServiceView />);

    expect(screen.getByText(new RegExp(`law of ${legalContact.country}`))).toBeTruthy();
  });
});
