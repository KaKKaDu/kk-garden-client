/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';

jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: () => <span />,
}));

const { AboutView } = await import('../AboutView/AboutView');
const { aboutViewTexts: texts } = await import('../AboutView/texts');
const { legalContact } = await import('@/features/legal/constants/legal-contact.constants');

describe('AboutView', () => {
  it('names the application in a link back to the home page', () => {
    render(<AboutView />);

    expect(screen.getByRole('link', { name: '2k-garden' }).getAttribute('href')).toBe('/');
  });

  it('explains the purpose of the application under the only top-level heading', () => {
    render(<AboutView />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: texts.introTitle })).toBeTruthy();
    expect(screen.getByText(texts.summary)).toBeTruthy();
  });

  it('describes every feature, in the order of the texts', () => {
    render(<AboutView />);

    const titles: string[] = within(screen.getByRole('list'))
      .getAllByRole('heading', { level: 2 })
      .map((heading: HTMLElement) => heading.textContent ?? '');

    expect(titles).toEqual(Object.values(texts.features).map((feature) => feature.title));
  });

  it('keeps every description right after its title', () => {
    render(<AboutView />);

    for (const feature of Object.values(texts.features)) {
      const description: HTMLElement = screen.getByText(feature.description);

      expect(description.tagName).toBe('P');
      expect(description.previousElementSibling?.textContent).toBe(feature.title);
    }
  });

  it('uses unique feature titles', () => {
    const titles: string[] = Object.values(texts.features).map((feature) => feature.title);

    expect(new Set(titles).size).toBe(titles.length);
  });

  it('explains which data the sign-in providers share', () => {
    render(<AboutView />);

    expect(screen.getByText(texts.dataUse)).toBeTruthy();
  });

  it('names the operator and says that no real money is charged', () => {
    render(<AboutView />);

    expect(texts.projectNote).toContain(legalContact.operatorName);
    expect(screen.getByText(/no real money is charged/)).toBeTruthy();
  });

  it('offers a button-styled link to the sign-in page', () => {
    render(<AboutView />);

    expect(
      screen.getByRole('button', { name: 'Sign in to get your garden' }).getAttribute('href'),
    ).toBe('/sign-in');
  });

  it('links to the privacy policy and the terms of service', () => {
    render(<AboutView />);

    expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe(
      '/privacy',
    );
    expect(screen.getByRole('link', { name: 'Terms of service' }).getAttribute('href')).toBe(
      '/terms',
    );
  });
});
