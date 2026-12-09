import { cn } from '@/utils/class-names.utils';

export const signInTabsClassNames = {
  tabs: cn('flex', 'flex-1 gap-7'),
  tabList: cn('grid', 'w-full gap-2', 'grid-cols-2'),
  tabContent: cn('flex flex-1 flex-col', 'justify-center space-y-7'),
  titleCopy: cn('space-y-2'),
  pageTitle: cn('text-4xl font-semibold tracking-tight'),
  instructions: cn('text-muted-foreground', 'text-sm leading-6'),
  loginContent: cn('space-y-6'),
  separator: cn('relative flex items-center'),
  separatorRule: cn('flex-1', 'h-px', 'bg-border'),
  separatorText: cn(
    'px-3',
    'text-muted-foreground',
    'text-xs font-medium uppercase tracking-wider',
  ),
  socialButtons: cn('space-y-3'),
} as const;
