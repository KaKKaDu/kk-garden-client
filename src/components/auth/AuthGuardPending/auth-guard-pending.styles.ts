import { cn } from '@/utils/class-names.utils';

export const authGuardPendingClassNames = {
  root: cn('flex min-h-dvh items-center justify-center'),
  spinner: cn('size-8'),
} as const;
