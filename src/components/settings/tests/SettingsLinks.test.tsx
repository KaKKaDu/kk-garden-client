/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';

const { SettingsLinks } = await import('@/components/settings/SettingsLinks/SettingsLinks');

describe('SettingsLinks', () => {
  it('links to the privacy policy, the terms and the about page', () => {
    render(<SettingsLinks />);

    const navigation = screen.getByRole('navigation', { name: 'Legal information and about' });
    const links = [...navigation.querySelectorAll('a')].map((link) => [
      link.textContent,
      link.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Privacy policy', '/privacy'],
      ['Terms of service', '/terms'],
      ['About 2k-garden', '/about'],
    ]);
  });
});
