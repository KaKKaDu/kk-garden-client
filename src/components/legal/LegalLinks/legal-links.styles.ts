import { cn } from '@/utils/class-names.utils';

export const legalLinksClassNames = {
  nav: cn(
    'flex flex-wrap items-center justify-center',
    'gap-2',
    'text-muted-foreground',
    'text-xs',
  ),
  link: cn('rounded-sm underline underline-offset-4 hover:text-foreground hover:no-underline'),
  separator: cn('select-none'),
} as const;
