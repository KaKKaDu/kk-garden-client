/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: ({ name }: { name: string }) => <i data-icon={name} />,
}));

const { HeaderLogoButton } = await import('../HeaderLogoButton/HeaderLogoButton');

const renderLogo = (props: { isActive?: boolean; isMenuOpen?: boolean } = {}) => {
  const onMenuOpen = jest.fn();
  const onNavigate = jest.fn();
  const view = render(
    <HeaderLogoButton
      isActive={props.isActive ?? false}
      isMenuOpen={props.isMenuOpen ?? false}
      onMenuOpen={onMenuOpen}
      onNavigate={onNavigate}
    />,
  );
  return { ...view, onMenuOpen, onNavigate };
};

describe('HeaderLogoButton', () => {
  it('has a menu button and a home link, both with the logo', () => {
    const { container } = renderLogo();

    expect(screen.getByRole('button', { name: 'Open menu' })).toBeTruthy();
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/');
    expect(container.querySelectorAll('i[data-icon="logo"]')).toHaveLength(2);
  });

  it('opens the menu from the menu button', () => {
    const { onMenuOpen } = renderLogo();

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(onMenuOpen).toHaveBeenCalledTimes(1);
  });

  it('tells whether the menu is open', () => {
    renderLogo({ isMenuOpen: true });

    expect(screen.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded')).toBe(
      'true',
    );
  });

  it('closes the menu when the home link is used', () => {
    const { container, onNavigate } = renderLogo();

    fireEvent.click(container.querySelector('a') as HTMLAnchorElement);

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('marks the home link as the current page on the home page', () => {
    const active = renderLogo({ isActive: true }).container.querySelector('a');
    const inactive = renderLogo().container.querySelector('a');

    expect(active?.getAttribute('aria-current')).toBe('page');
    expect(inactive?.hasAttribute('aria-current')).toBe(false);
  });
});
