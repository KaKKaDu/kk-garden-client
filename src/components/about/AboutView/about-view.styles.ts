import { cn } from '@/utils/class-names.utils';

export const aboutViewClassNames = {
  main: cn('flex items-center justify-center', 'min-h-screen p-4 sm:p-8', 'bg-muted/40'),
  card: cn(
    'flex flex-col',
    'w-full max-w-3xl gap-8 p-6 sm:p-10',
    'border-2 bg-card',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  header: cn('flex flex-col', 'gap-5'),
  brandRow: cn('flex items-center', 'gap-4'),
  brandName: cn('text-4xl font-semibold tracking-tight'),
  summary: cn('text-lg leading-8'),
  features: cn('grid', 'gap-4 sm:grid-cols-2'),
  feature: cn(
    'flex flex-col',
    'gap-4 p-5',
    'border-2 border-primary/60 bg-primary/15',
    'rounded-2xl transition-transform duration-200 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100',
  ),
  featureTitle: cn('text-primary', 'text-2xl font-semibold tracking-tight'),
  featureDescription: cn(
    'flex-1',
    'p-4',
    'border-2 border-primary/30 bg-card text-foreground/85',
    'rounded-xl text-sm leading-6',
  ),
  notes: cn('flex flex-col', 'gap-3'),
  note: cn('text-muted-foreground', 'text-sm leading-6'),
  signIn: cn('self-start'),
  footer: cn('pt-6', 'border-t'),
} as const;
