import type { OwnershipVerificationStatus } from '@kk-garden/shared/types';
import { cn } from '@/utils/class-names.utils';

export const verificationCheckItemClassNames = {
  root: cn(
    'group block overflow-hidden',
    'border rounded-xl',
    'shadow-[var(--component-shadow-moderate)]',
    'transition-[transform,box-shadow,border-color] duration-200',
    'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[var(--component-shadow-hover)]',
    'open:border-primary/40',
    'motion-reduce:transition-none',
  ),
  success: cn('border-sharing-approved/30 bg-card'),
  failed: cn('border-destructive/30 bg-card'),
  blocked: cn('border-sharing-pending/30 bg-card'),
  summary: cn(
    'flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5',
    'outline-none transition-colors duration-150',
    'hover:bg-muted/40 active:bg-muted/60 group-open:bg-muted/40',
    'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
    '[&::-webkit-details-marker]:hidden',
    'motion-reduce:transition-none',
  ),
  icon: cn('mt-0.5 size-5 shrink-0'),
  content: cn('min-w-0 flex-1'),
  heading: cn('flex flex-wrap items-center justify-between gap-2'),
  label: cn('font-medium text-card-foreground'),
  status: cn('rounded-full px-2 py-0.5', 'text-xs font-semibold'),
  statusSuccess: cn('bg-sharing-approved/10 text-sharing-approved'),
  statusFailed: cn('bg-destructive/10 text-destructive'),
  statusBlocked: cn('bg-sharing-pending/10 text-sharing-pending'),
  expandIcon: cn(
    'mt-0.5 size-4 shrink-0 text-muted-foreground',
    'transition-transform duration-200 group-open:rotate-180',
    'motion-reduce:transition-none',
  ),
  descriptionPanel: cn(
    'grid grid-rows-[0fr] border-t border-border/0 bg-muted/30',
    'transition-[grid-template-rows,border-color] duration-200',
    'group-open:grid-rows-[1fr] group-open:border-border/60',
    'motion-reduce:transition-none',
  ),
  descriptionContent: cn('min-h-0 overflow-hidden px-4 pb-4 pl-12 pt-3'),
  description: cn('text-sm leading-relaxed text-muted-foreground'),
  error: cn('mt-3 break-words', 'text-destructive', 'text-xs'),
  errorLabel: cn('mb-1 block font-semibold'),
} as const;

export const getVerificationCheckItemClassName = (status: OwnershipVerificationStatus): string =>
  cn(
    verificationCheckItemClassNames.root,
    status === 'success'
      ? verificationCheckItemClassNames.success
      : status === 'failed'
        ? verificationCheckItemClassNames.failed
        : verificationCheckItemClassNames.blocked,
  );

export const getVerificationCheckItemIconClassName = (
  status: OwnershipVerificationStatus,
): string =>
  cn(
    verificationCheckItemClassNames.icon,
    status === 'success'
      ? 'text-sharing-approved'
      : status === 'failed'
        ? 'text-destructive'
        : 'text-sharing-pending',
  );

export const getVerificationCheckItemStatusClassName = (
  status: OwnershipVerificationStatus,
): string =>
  cn(
    verificationCheckItemClassNames.status,
    status === 'success'
      ? verificationCheckItemClassNames.statusSuccess
      : status === 'failed'
        ? verificationCheckItemClassNames.statusFailed
        : verificationCheckItemClassNames.statusBlocked,
  );
