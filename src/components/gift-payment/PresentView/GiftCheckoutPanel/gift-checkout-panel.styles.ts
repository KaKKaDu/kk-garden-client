import { cn } from '@/utils/class-names.utils';

export const giftCheckoutPanelClassNames = {
  panel: cn(
    'relative isolate mt-8 overflow-hidden p-5',
    'border-2 border-primary/40 bg-gradient-to-br from-primary/15 via-card to-accent/30 ring-1 ring-accent/30',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  ribbon: cn(
    'pointer-events-none absolute inset-x-0 top-0 h-2',
    'bg-gradient-to-r from-primary via-accent to-primary',
  ),
  glow: cn(
    'pointer-events-none absolute -right-8 -bottom-8 size-28 rounded-full',
    'bg-accent/25 blur-xl',
  ),
  content: cn('relative z-10 flex items-center justify-between', 'gap-4'),
  email: cn('break-all', 'font-medium'),
  actions: cn('flex shrink-0 items-center', 'gap-3'),
  statusIcon: cn('size-6'),
  actionButton: cn('size-14 border-primary bg-primary text-primary-foreground'),
  actionIcon: cn('size-6'),
  loadingIcon: cn('size-5'),
} as const;
