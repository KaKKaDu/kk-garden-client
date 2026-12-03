import { cn } from '@/utils/class-names.utils';

export const mobileMenuCloseButtonClassNames = {
  wrapper: cn(
    'grid',
    'transition-[grid-template-rows,margin,opacity] duration-200 motion-reduce:transition-none md:hidden',
  ),
  openWrapper: cn('grid-rows-[1fr]', 'mb-0', 'opacity-100'),
  closedWrapper: cn('grid-rows-[0fr]', '-mb-4', 'opacity-0'),
  content: cn('flex min-h-0 justify-center'),
  closedContent: cn('overflow-hidden'),
} as const;

export const getMobileMenuCloseWrapperClassName = (isMenuOpen: boolean): string =>
  cn(
    mobileMenuCloseButtonClassNames.wrapper,
    isMenuOpen
      ? mobileMenuCloseButtonClassNames.openWrapper
      : mobileMenuCloseButtonClassNames.closedWrapper,
  );

export const getMobileMenuCloseContentClassName = (isMenuOpen: boolean): string =>
  cn(
    mobileMenuCloseButtonClassNames.content,
    isMenuOpen ? undefined : mobileMenuCloseButtonClassNames.closedContent,
  );
