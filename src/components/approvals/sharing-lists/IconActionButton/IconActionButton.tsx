import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/utils/class-names.utils';
import { iconActionButtonClassNames as classNames } from './icon-action-button.styles';

export type IconActionButtonProps = {
  className?: string;
  disabled: boolean;
  icon: ReactNode;
  isBusy: boolean;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'outline' | 'destructive';
};

export const IconActionButton = ({
  className,
  disabled,
  icon,
  isBusy,
  label,
  onClick,
  variant = 'default',
}: IconActionButtonProps): ReactNode => {
  const triggerClassName: string = useMemo(
    (): string => cn(classNames.button, className),
    [className],
  );
  const buttonIcon: ReactNode = useMemo(
    (): ReactNode => (isBusy ? <Spinner aria-hidden="true" /> : icon),
    [icon, isBusy],
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-disabled={disabled}
            aria-label={label}
            className={triggerClassName}
            onClick={onClick}
            size="icon"
            type="button"
            variant={variant}
          />
        }
      >
        {buttonIcon}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};
