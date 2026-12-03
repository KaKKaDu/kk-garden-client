import { cn } from '@/utils/class-names.utils';

export const giftHistoryItemClassNames = {
  item: cn(
    'relative isolate space-y-4 overflow-hidden p-4 pt-6 sm:p-5 sm:pt-7',
    'rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/20',
    'shadow-[var(--component-shadow-moderate)]',
  ),
  ribbon: cn(
    'pointer-events-none absolute inset-x-0 top-0 h-2',
    'bg-gradient-to-r from-primary via-accent to-primary',
  ),
  itemHeader: cn('flex flex-col gap-3', 'sm:flex-row sm:items-start sm:justify-between'),
  recipient: cn('flex min-w-0 items-center gap-3'),
  giftIcon: cn(
    'flex size-11 shrink-0 items-center justify-center',
    'rounded-xl border border-primary/25 bg-primary/10 text-primary',
  ),
  recipientDetails: cn('min-w-0'),
  recipientLabel: cn('text-xs font-medium uppercase tracking-wide text-muted-foreground'),
  recipientEmail: cn('mt-1 break-all text-base font-semibold'),
  badges: cn('flex flex-wrap gap-2'),
  badge: cn('rounded-full border px-2.5 py-1 text-xs font-medium'),
  paidBadge: cn('border-primary/30 bg-primary/10 text-primary'),
  pendingBadge: cn('border-accent/40 bg-accent/15 text-foreground'),
  inactiveBadge: cn('border-border bg-muted text-muted-foreground'),
  invitationBadge: cn('border-border bg-background text-foreground'),
  details: cn('flex flex-wrap gap-2'),
  dateChip: cn(
    'inline-flex items-center gap-1.5 px-2.5 py-1.5',
    'rounded-full border border-border/80 bg-background/80 text-xs text-muted-foreground',
  ),
  dateIcon: cn('size-3.5 shrink-0 text-primary'),
} as const;
