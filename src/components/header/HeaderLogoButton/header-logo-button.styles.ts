import { cn } from '@/utils/class-names.utils';
import { headerClassNames } from '../header.styles';

export const headerLogoButtonClassNames = {
  menuButton: cn('md:hidden'),
  hiddenMenuButton: cn('hidden'),
  homeLink: cn('hidden md:inline-grid'),
  visibleHomeLink: cn('inline-grid'),
  logo: cn('size-9'),
} as const;

export const getMenuButtonClassName = (isMenuOpen: boolean): string =>
  isMenuOpen ? headerLogoButtonClassNames.hiddenMenuButton : headerLogoButtonClassNames.menuButton;

export const getHomeLinkClassName = (isMenuOpen: boolean, isActive: boolean): string =>
  cn(
    isMenuOpen ? headerLogoButtonClassNames.visibleHomeLink : headerLogoButtonClassNames.homeLink,
    isActive ? headerClassNames.activeMenuItem : undefined,
  );
