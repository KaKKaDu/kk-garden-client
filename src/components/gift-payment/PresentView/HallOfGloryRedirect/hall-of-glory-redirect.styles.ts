import { cn } from '@/utils/class-names.utils';

export const hallOfGloryRedirectClassNames = {
  link: cn(
    'flex w-full max-w-xl items-center justify-center px-4 py-3',
    'border-2 border-destructive/40 bg-card/60 text-card-foreground backdrop-blur-sm',
    'rounded-2xl shadow-[var(--component-shadow-moderate)]',
    'transition-[transform,box-shadow,background-color,border-color] duration-150',
    'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-foreground hover:bg-card/80 hover:shadow-[var(--component-shadow-hover)]',
    'active:translate-x-[2px] active:translate-y-[2px] active:shadow-[var(--component-shadow-pressed)]',
    'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    'motion-reduce:transition-none',
  ),
  content: cn('flex items-center justify-center gap-3 text-center'),
  icon: cn('size-6 shrink-0 text-primary'),
  label: cn('text-base font-semibold sm:text-lg'),
  arrow: cn('size-5 shrink-0 text-muted-foreground'),
} as const;
