import { cn } from '@/utils/class-names.utils';

export const giftErrorChipClassNames = {
  root: cn(
    'mt-2 inline-flex max-w-full items-start',
    'gap-2 px-3 py-2',
    'border border-destructive/30 bg-destructive/10 text-destructive',
    'rounded-xl text-sm',
  ),
  icon: cn('mt-0.5 size-4 shrink-0'),
  message: cn('min-w-0 break-words'),
} as const;
