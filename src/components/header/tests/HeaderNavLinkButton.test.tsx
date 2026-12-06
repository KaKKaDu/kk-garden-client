/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: ({ name }: { name: string }) => <i data-icon={name} />,
}));

const { HeaderNavLinkButton } = await import('../HeaderNavLinkButton/HeaderNavLinkButton');

type Props = Partial<Parameters<typeof HeaderNavLinkButton>[0]>;
const renderLink = (props: Props = {}) => {
  const onNavigate = props.onNavigate ?? jest.fn();
  const { container } = render(
    <HeaderNavLinkButton
      href="/present"
      iconName="gift"
      isActive={false}
      isMenuOpen
      isMobile={false}
      label="Send a garden gift"
      onNavigate={onNavigate}
      {...props}
    />,
  );
  return { link: container.querySelector('a') as HTMLAnchorElement, onNavigate };
};

describe('HeaderNavLinkButton', () => {
  it('links to its page with a label and icon', () => {
    const { link } = renderLink();

    expect(link.getAttribute('href')).toBe('/present');
    expect(link.getAttribute('aria-label')).toBe('Send a garden gift');
    expect(link.querySelector('i')?.getAttribute('data-icon')).toBe('gift');
  });

  it('marks the current page', () => {
    expect(renderLink({ isActive: true }).link.getAttribute('aria-current')).toBe('page');
    expect(renderLink({ isActive: false }).link.hasAttribute('aria-current')).toBe(false);
  });

  it('calls onNavigate when clicked', () => {
    const { link, onNavigate } = renderLink();

    fireEvent.click(link);

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('is hidden and unfocusable while the mobile menu is closed', () => {
    const { link } = renderLink({ isMenuOpen: false, isMobile: true });

    expect(link.getAttribute('aria-hidden')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
  });

  it('treats an unknown screen size like mobile', () => {
    expect(renderLink({ isMenuOpen: false, isMobile: null }).link.getAttribute('tabindex')).toBe(
      '-1',
    );
  });

  it('stays reachable on desktop even with the menu closed', () => {
    const { link } = renderLink({ isMenuOpen: false, isMobile: false });

    expect(link.getAttribute('aria-hidden')).toBe('false');
    expect(link.getAttribute('tabindex')).toBe('0');
  });
});
