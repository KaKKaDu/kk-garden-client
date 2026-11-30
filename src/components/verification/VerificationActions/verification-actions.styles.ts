import { cn } from '@/utils/class-names.utils';

export const verificationActionsClassNames = {
  actionArea: cn('flex w-full flex-col items-center gap-3'),
  checkButton: cn('w-full'),
  accountStatus: cn('flex items-center gap-2', 'text-muted-foreground', 'text-sm'),
  error: cn('text-destructive', 'text-sm'),
  errorPanel: cn('mt-6 p-4', 'border border-destructive/40 bg-destructive/5 text-destructive'),
} as const;
