import { cn } from '@/utils/class-names.utils';

export const ownershipCheckErrorClassNames = {
  alert: cn(
    'flex flex-col items-center',
    'gap-3 p-4',
    'border border-destructive/40 bg-destructive/5 text-destructive',
    'rounded-xl',
  ),
} as const;
