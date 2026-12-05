import { cn } from '@/utils/class-names.utils';

export const iconActionButtonClassNames = {
  button: cn('size-10 rounded-full', 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50'),
} as const;
