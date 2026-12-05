import { cn } from '@/utils/class-names.utils';

export const hallOfGloryViewClassNames = {
  main: cn('flex items-center justify-center', 'min-h-[calc(100vh-1rem)] p-4 sm:p-8'),
  section: cn(
    'w-full max-w-3xl space-y-6 p-6 sm:p-8',
    'border-2 border-primary/20 bg-card text-card-foreground',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  loading: cn('flex items-center gap-2 text-sm text-muted-foreground'),
} as const;
