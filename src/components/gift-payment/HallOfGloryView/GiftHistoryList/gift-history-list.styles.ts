import { cn } from '@/utils/class-names.utils';

export const giftHistoryListClassNames = {
  list: cn('grid gap-3'),
  empty: cn('rounded-xl border border-border bg-background p-5 text-sm text-muted-foreground'),
  loadMore: cn('w-full sm:w-auto'),
} as const;
