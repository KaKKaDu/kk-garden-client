/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const onSelect = jest.fn();
const renderMenu = (contentProps = {}) =>
  render(
    <DropdownMenu>
      <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" {...contentProps}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuItem onClick={onSelect}>Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>Billing</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
const open = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
  });
};

describe('DropdownMenu', () => {
  it('keeps the menu closed at first', () => {
    renderMenu();

    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('button').getAttribute('data-slot')).toBe('dropdown-menu-trigger');
  });

  it('opens the menu with its group, label, items and separator', async () => {
    renderMenu();
    await open();

    const menu = screen.getByRole('menu');
    for (const slot of [
      'dropdown-menu-content',
      'dropdown-menu-group',
      'dropdown-menu-label',
      'dropdown-menu-item',
      'dropdown-menu-separator',
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }
    expect(menu.className).toContain('w-64');
  });

  it('places the menu below and aligned to the end by default', async () => {
    renderMenu();
    await open();

    expect(screen.getByRole('menu').getAttribute('data-side')).toBe('bottom');
    expect(screen.getByRole('menu').getAttribute('data-align')).toBe('end');
  });

  it('calls the handler of a clicked item', async () => {
    renderMenu();
    await open();

    await act(async () => {
      fireEvent.click(screen.getByRole('menuitem', { name: 'Profile' }));
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('marks a disabled item', async () => {
    renderMenu();
    await open();

    expect(screen.getByRole('menuitem', { name: 'Billing' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
  });
});
