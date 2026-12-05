import { cn } from '@/utils/class-names.utils';

export const searchResultsClassNames = {
  root: cn('w-full', 'space-y-4'),
  list: cn('grid w-full gap-3'),
  status: cn('flex items-center gap-2', 'text-sm text-muted-foreground'),
  error: cn('text-sm text-destructive'),
  empty: cn('rounded-xl border border-border bg-card/60 p-4', 'text-sm text-muted-foreground'),
} as const;
