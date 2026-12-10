import { cn } from '@/utils/class-names.utils';
import { headerMenuPanelClassNames as menuPanel } from '../header-menu-panel.styles';

export const settingsMenuButtonClassNames = {
  triggerIcon: cn('size-8'),
  popover: cn(menuPanel.panel, 'flex flex-col', 'w-[min(20rem,calc(100vw-2rem))]'),
  separator: menuPanel.separator,
} as const;
