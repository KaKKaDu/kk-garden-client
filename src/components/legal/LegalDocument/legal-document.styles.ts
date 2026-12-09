import { cn } from '@/utils/class-names.utils';

export const legalDocumentClassNames = {
  main: cn('flex justify-center', 'min-h-screen p-4 sm:p-8', 'bg-muted/40'),
  card: cn(
    'flex flex-col',
    'w-full max-w-3xl gap-8 p-6 sm:p-10',
    'border-2 bg-card',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  header: cn('flex flex-col', 'gap-3'),
  title: cn('text-4xl font-semibold tracking-tight'),
  updated: cn('text-muted-foreground', 'text-sm'),
  intro: cn('text-base leading-7'),
  section: cn('flex flex-col', 'gap-3'),
  sectionHeading: cn('text-xl font-semibold tracking-tight'),
  paragraph: cn('text-muted-foreground', 'text-sm leading-6'),
  list: cn('flex flex-col', 'gap-2 pl-5', 'text-muted-foreground', 'list-disc text-sm leading-6'),
  footer: cn('flex flex-col', 'gap-8 pt-6', 'border-t'),
  footerNavigation: cn('pt-6', 'border-t'),
  contact: cn('text-sm leading-6'),
  contactLink: cn(
    'text-primary',
    'font-medium underline underline-offset-4 break-all hover:no-underline',
  ),
} as const;
