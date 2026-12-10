import { cn } from '@/utils/class-names.utils';
import { headerMenuPanelClassNames as menuPanel } from '@/components/header/header-menu-panel.styles';

export const passkeyListItemClassNames = {
  item: cn('flex items-center', 'min-h-10 gap-2 py-1 pr-1 pl-2.5', 'rounded-lg', 'text-sm'),
  confirmItem: cn('bg-destructive/5'),
  form: cn('flex flex-1 items-center', 'gap-1'),
  input: cn('h-8 min-w-0 flex-1'),
  keyIcon: menuPanel.icon,
  name: cn('min-w-0 flex-1 truncate'),
  actions: cn('flex items-center', 'gap-1'),
} as const;

export const getPasskeyListItemClassName = (isConfirmingRemoval: boolean): string =>
  cn(
    passkeyListItemClassNames.item,
    isConfirmingRemoval ? passkeyListItemClassNames.confirmItem : undefined,
  );
