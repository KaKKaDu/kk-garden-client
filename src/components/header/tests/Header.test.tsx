/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

let pathname: string | null = '/';
let isMobile: boolean | null = true;
let mediaChange: (() => void) | undefined;
type Props = Record<string, unknown>;
const navLinks: Props[] = [];

jest.unstable_mockModule('next/navigation', () => ({ usePathname: () => pathname }));
jest.unstable_mockModule('@/components/header/use-media-query', () => ({
  useMediaQuery: (_query: string, onChange: () => void) => {
    mediaChange = onChange;
    return isMobile;
  },
}));
jest.unstable_mockModule('@/components/header/HeaderNavLinkButton/HeaderNavLinkButton', () => ({
  HeaderNavLinkButton: (props: Props) => {
    navLinks.push(props);
    return (
      <a
        href={String(props.href)}
        data-active={String(props.isActive)}
        data-open={String(props.isMenuOpen)}
      />
    );
  },
}));
jest.unstable_mockModule('@/components/header/HeaderLogoButton/HeaderLogoButton', () => ({
  HeaderLogoButton: (props: { isActive: boolean; onMenuOpen: () => void }) => (
    <button data-home-active={String(props.isActive)} onClick={props.onMenuOpen} type="button">
      open
    </button>
  ),
}));
jest.unstable_mockModule('@/components/header/MobileMenuCloseButton/MobileMenuCloseButton', () => ({
  MobileMenuCloseButton: () => null,
}));
jest.unstable_mockModule(
  '@/components/header/AccentColorPickerButton/AccentColorPickerButton',
  () => ({
    AccentColorPickerButton: () => null,
  }),
);
jest.unstable_mockModule('@/components/header/ProfileDropdown/ProfileDropdown', () => ({
  ProfileDropdown: (props: { isActive: boolean }) => (
    <span data-profile-active={String(props.isActive)} />
  ),
}));

jest.unstable_mockModule('@/components/header/SettingsMenuButton/SettingsMenuButton', () => ({
  SettingsMenuButton: () => <span data-settings-button="true" />,
}));

const { Header } = await import('../Header');

const activeLinks = (): string[] =>
  [...document.querySelectorAll('a[data-active="true"]')].map(
    (link) => link.getAttribute('href') ?? '',
  );

describe('Header', () => {
  beforeEach(() => {
    pathname = '/';
    isMobile = true;
    navLinks.length = 0;
  });

  it('renders a labelled navigation with three page links', () => {
    render(<Header />);

    expect(screen.getByRole('navigation', { name: 'Header navigation' })).toBeTruthy();
    expect([...document.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual([
      '/approvals',
      '/present',
      '/verification',
    ]);
  });

  it('marks home as active only on the exact root path', () => {
    render(<Header />);

    expect(document.querySelector('[data-home-active]')?.getAttribute('data-home-active')).toBe(
      'true',
    );
    expect(activeLinks()).toEqual([]);
  });

  it('marks a section active on its page and its sub-pages', () => {
    pathname = '/present/hall-of-glory';

    render(<Header />);

    expect(activeLinks()).toEqual(['/present']);
    expect(document.querySelector('[data-home-active]')?.getAttribute('data-home-active')).toBe(
      'false',
    );
  });

  it('does not treat a longer path with the same start as the section', () => {
    pathname = '/presents';

    render(<Header />);

    expect(activeLinks()).toEqual([]);
  });

  it('marks the profile menu active on profile pages', () => {
    pathname = '/profile/delete-account';

    render(<Header />);

    expect(
      document.querySelector('[data-profile-active]')?.getAttribute('data-profile-active'),
    ).toBe('true');
  });

  it('opens the menu with a backdrop and closes it from the backdrop', async () => {
    render(<Header />);
    expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'open' })));
    expect(document.querySelector('a')?.getAttribute('data-open')).toBe('true');

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Close menu' })));
    expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull();
  });

  it('closes the menu when the screen size changes', async () => {
    render(<Header />);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'open' })));

    await act(async () => mediaChange?.());

    expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull();
  });

  it('works without a pathname', () => {
    pathname = null;

    render(<Header />);

    expect(activeLinks()).toEqual([]);
    expect(navLinks.every((props) => props.isMobile === true)).toBe(true);
  });
});
