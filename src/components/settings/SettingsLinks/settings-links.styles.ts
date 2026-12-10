import { cn } from '@/utils/class-names.utils';
import { headerMenuPanelClassNames as menuPanel } from '@/components/header/header-menu-panel.styles';

export const settingsLinksClassNames = {
  list: cn('flex flex-col'),
  link: menuPanel.item,
  icon: menuPanel.icon,
} as const;
