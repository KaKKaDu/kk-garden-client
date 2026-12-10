import { cn } from '@/utils/class-names.utils';

export const headerMenuPanelClassNames = {
  panel: cn('min-w-48 p-2'),
  header: cn('px-2.5 py-2'),
  title: cn('block', 'text-sm font-semibold'),
  description: cn('block', 'mt-0.5', 'text-muted-foreground', 'text-xs font-normal'),
  body: cn('flex flex-col', 'gap-3 px-2.5 pt-1 pb-2'),
  item: cn(
    'flex w-full items-center',
    'gap-2 px-2.5 py-2.5',
    'rounded-lg outline-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground',
    'cursor-pointer text-left text-sm transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
  ),
  dangerItem: cn(
    'bg-destructive/5 text-destructive',
    'hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive focus-visible:bg-destructive/10',
  ),
  separator: cn('mx-2.5 my-2 h-px', 'border-0 bg-border'),
  icon: cn('size-4 shrink-0'),
} as const;
