import { cn } from '@/utils/class-names.utils';

export const signInErrorBlockClassNames = {
  block: cn(
    'p-4',
    'border border-destructive/40 bg-destructive/5 text-destructive',
    'rounded-xl text-sm',
  ),
} as const;
