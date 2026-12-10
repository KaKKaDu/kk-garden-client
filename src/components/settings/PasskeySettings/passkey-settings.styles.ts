import { cn } from '@/utils/class-names.utils';
import { headerMenuPanelClassNames as menuPanel } from '@/components/header/header-menu-panel.styles';

export const passkeySettingsClassNames = {
  section: cn('flex flex-col'),
  title: menuPanel.sectionTitle,
  loading: cn('flex justify-center', 'py-2.5'),
  list: cn('flex flex-col'),
  empty: cn('px-2.5 py-2', 'text-muted-foreground text-sm'),
  error: cn(
    'flex items-center',
    'mx-2.5 my-1 gap-2 px-3 py-2',
    'rounded-xl border border-destructive/40 bg-destructive/5',
    'text-sm text-destructive',
  ),
  success: cn(
    'flex items-center',
    'mx-2.5 my-1 gap-2 px-3 py-2',
    'rounded-xl border border-primary/30 bg-primary/5',
    'text-sm text-primary',
  ),
  feedbackIcon: cn('size-4 shrink-0'),
  freshSignIn: cn(
    'flex flex-col',
    'mx-2.5 my-1 gap-2 p-3',
    'rounded-xl border border-destructive/40 bg-destructive/5',
    'text-sm',
  ),
  signInAgainButton: cn('self-start'),
  addButton: cn(menuPanel.item, 'text-muted-foreground'),
  addIcon: menuPanel.icon,
} as const;

export const getPasskeyFeedbackClassName = (isError: boolean): string =>
  isError ? passkeySettingsClassNames.error : passkeySettingsClassNames.success;
