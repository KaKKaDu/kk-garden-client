import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { accessIndicatorClassNames as classNames } from './access-indicator.styles';

type AccessIndicatorProps = {
  direction: 'incoming' | 'outgoing';
  granted: boolean;
  label: string;
};

export const AccessIndicator = ({ direction, granted, label }: AccessIndicatorProps): ReactNode => {
  const ArrowIcon = direction === 'incoming' ? ArrowLeft : ArrowRight;
  const indicatorClassName = !granted
    ? classNames.indicatorInactive
    : direction === 'incoming'
      ? classNames.incomingIndicator
      : classNames.outgoingIndicator;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            aria-label={label}
            className={`${classNames.indicator} ${indicatorClassName}`}
            role="img"
            tabIndex={0}
          />
        }
      >
        <ArrowIcon aria-hidden="true" className={classNames.indicatorIcon} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};
