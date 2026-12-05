import { cn } from '@/utils/class-names.utils';

export const giftHistoryErrorClassNames = {
  error: cn('rounded-xl border border-destructive/30 bg-destructive/5 p-4'),
  errorText: cn('text-sm text-destructive'),
  retryButton: cn('mt-3'),
} as const;
