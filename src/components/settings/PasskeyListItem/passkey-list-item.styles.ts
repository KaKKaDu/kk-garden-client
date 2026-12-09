import { cn } from '@/utils/class-names.utils';

export const passkeyListItemClassNames = {
  item: cn(
    'flex items-center',
    'min-h-11 gap-2 px-3 py-1.5',
    'border-2 border-border bg-card rounded-lg',
    'text-sm',
  ),
  confirmItem: cn('border-destructive/40 bg-destructive/5'),
  form: cn('flex flex-1 items-center', 'gap-1'),
  input: cn('h-8 min-w-0 flex-1'),
  keyIcon: cn('size-4 shrink-0 text-primary'),
  name: cn('min-w-0 flex-1 truncate', 'font-medium'),
  actions: cn('flex items-center', 'gap-1'),
} as const;

export const getPasskeyListItemClassName = (isConfirmingRemoval: boolean): string =>
  cn(
    passkeyListItemClassNames.item,
    isConfirmingRemoval ? passkeyListItemClassNames.confirmItem : undefined,
  );
