import { cn } from '@/utils/class-names.utils';

export const presentViewClassNames = {
  main: cn('flex items-center justify-center', 'min-h-[calc(100vh-1rem)] p-4 sm:p-8'),
  section: cn(
    'w-full',
    'max-w-xl p-8 sm:p-10',
    'border-2 border-primary/20 bg-card text-card-foreground',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
} as const;
