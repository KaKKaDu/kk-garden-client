/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: (props: { name: string }) => <i data-icon={props.name} />,
}));
jest.unstable_mockModule('@/components/settings/PasskeySettings/PasskeySettings', () => ({
  PasskeySettings: () => <section aria-label="passkeys" />,
}));
jest.unstable_mockModule('@/components/settings/SettingsLinks/SettingsLinks', () => ({
  SettingsLinks: () => <nav aria-label="links" />,
}));

const { SettingsMenuButton } = await import('../SettingsMenuButton/SettingsMenuButton');

describe('SettingsMenuButton', () => {
  it('shows the settings icon on a labelled button', () => {
    render(<SettingsMenuButton isMenuOpen isMobile={false} />);

    const button = screen.getByRole('button', { name: 'Settings' });
    expect(button.querySelector('[data-icon="settings"]')).toBeTruthy();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a settings dialog with the passkeys and the links', async () => {
    render(<SettingsMenuButton isMenuOpen isMobile={false} />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Settings' })));

    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'passkeys' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'links' })).toBeTruthy();
    expect(screen.getAllByRole('separator')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeTruthy();
  });

  it('focuses the panel itself when opened by a click', async () => {
    render(<SettingsMenuButton isMenuOpen isMobile={false} />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Settings' })));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Settings' }));
  });

  it('is hidden from keyboard and screen readers in the folded mobile menu', () => {
    render(<SettingsMenuButton isMenuOpen={false} isMobile />);

    const button = document.querySelector('button[aria-label="Settings"]') as HTMLButtonElement;
    expect(button.getAttribute('aria-hidden')).toBe('true');
    expect(button.getAttribute('tabindex')).toBe('-1');
  });
});
