import { cn } from '@/utils/class-names.utils';

export const passkeySettingsClassNames = {
  section: cn('flex flex-col', 'gap-3'),
  title: cn('text-sm font-semibold'),
  loading: cn('flex justify-center', 'py-2'),
  list: cn('flex flex-col', 'gap-2'),
  empty: cn('text-muted-foreground text-sm'),
  error: cn(
    'flex items-center',
    'gap-2 px-3 py-2',
    'rounded-xl border border-destructive/40 bg-destructive/5',
    'text-sm text-destructive',
  ),
  success: cn(
    'flex items-center',
    'gap-2 px-3 py-2',
    'rounded-xl border border-primary/30 bg-primary/5',
    'text-sm text-primary',
  ),
  feedbackIcon: cn('size-4 shrink-0'),
  freshSignIn: cn(
    'flex flex-col',
    'gap-2 p-3',
    'border-2 border-destructive/40 bg-destructive/5 rounded-lg',
    'text-sm',
  ),
  signInAgainButton: cn('self-start'),
  addButton: cn('min-h-11 w-full'),
} as const;

export const getPasskeyFeedbackClassName = (isError: boolean): string =>
  isError ? passkeySettingsClassNames.error : passkeySettingsClassNames.success;
