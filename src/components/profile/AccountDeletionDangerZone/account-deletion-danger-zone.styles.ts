import { cn } from '@/utils/class-names.utils';

export const accountDeletionDangerZoneClassNames = {
  section: cn(
    'mx-auto w-full max-w-2xl',
    'p-6 sm:p-8',
    'border-2 border-destructive/40 bg-destructive/5 text-card-foreground',
    'rounded-3xl shadow-[var(--component-shadow-moderate)]',
  ),
  heading: cn('flex items-center', 'gap-3'),
  icon: cn('size-5 text-destructive'),
  title: cn('text-lg font-semibold'),
  description: cn('mt-3', 'text-muted-foreground text-sm'),
  form: cn('mt-6 flex flex-col', 'gap-4'),
  field: cn('flex flex-col', 'gap-2'),
  label: cn('text-sm font-medium'),
  input: cn('border-destructive/40 focus-visible:border-destructive'),
  invalidInput: cn('border-destructive focus-visible:border-destructive'),
  hint: cn('text-muted-foreground text-xs'),
  error: cn('text-destructive text-sm'),
  deleteButton: cn('self-start'),
} as const;

export const getConfirmationInputClassName = (isInvalid: boolean): string =>
  cn(
    accountDeletionDangerZoneClassNames.input,
    isInvalid ? accountDeletionDangerZoneClassNames.invalidInput : undefined,
  );
