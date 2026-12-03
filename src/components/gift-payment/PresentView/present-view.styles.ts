import { cn } from '@/utils/class-names.utils';

export const presentViewClassNames = {
  main: cn(
    'flex flex-col items-center justify-center gap-5',
    'min-h-[calc(100vh-1rem)] p-4 sm:p-8',
  ),
  section: cn(
    'w-full',
    'max-w-xl p-6 sm:p-8',
    'border-2 border-primary/20 bg-card text-card-foreground',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
} as const;
