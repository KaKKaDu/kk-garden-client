import { cn } from '@/utils/class-names.utils';

export const verificationViewClassNames = {
  main: cn('mx-auto w-full max-w-4xl', 'p-4 sm:p-8'),
  section: cn(
    'w-full space-y-8 p-6 sm:p-8',
    'border-2 border-primary/20 bg-card text-card-foreground',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  results: cn(
    'mx-auto w-full max-w-4xl space-y-6 p-5 sm:p-6',
    'rounded-2xl border-2 border-primary/20 bg-card text-card-foreground',
    'shadow-[var(--component-shadow-moderate)]',
  ),
  noGardenPanel: cn('p-4', 'rounded-xl border border-border bg-muted/40 text-muted-foreground'),
} as const;
