/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: () => <span />,
}));

const { PrivacyPolicyView } = await import('../PrivacyPolicyView/PrivacyPolicyView');
const { privacyPolicyViewTexts: texts } = await import('../PrivacyPolicyView/texts');
const { legalContact } = await import('@/features/legal/constants/legal-contact.constants');

describe('PrivacyPolicyView', () => {
  it('shows its title and intro', () => {
    render(<PrivacyPolicyView />);

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeTruthy();
    expect(screen.getByText(texts.intro)).toBeTruthy();
  });

  it('renders one heading for every section, in the order of the texts', () => {
    render(<PrivacyPolicyView />);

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

  it('says that payments are simulated and no payment data is collected', () => {
    render(<PrivacyPolicyView />);

    expect(screen.getByText(/payments are simulated and no card or bank data/i)).toBeTruthy();
  });

  it('names the Polish supervisory authority for complaints', () => {
    render(<PrivacyPolicyView />);

    expect(screen.getByText(/Personal Data Protection Office/)).toBeTruthy();
  });

  it('gives the controller contact email', () => {
    render(<PrivacyPolicyView />);

    expect(
      screen.getByText(new RegExp(`reach the controller at ${legalContact.email}`)),
    ).toBeTruthy();
  });
});
