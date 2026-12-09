import { cn } from '@/utils/class-names.utils';

export const settingsLinksClassNames = {
  list: cn('flex flex-col', 'gap-1'),
  link: cn(
    'flex items-center',
    'min-h-11 gap-3 px-3',
    'rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
    'text-sm font-medium transition-colors motion-reduce:transition-none',
  ),
  icon: cn('size-4 shrink-0 text-primary'),
} as const;
