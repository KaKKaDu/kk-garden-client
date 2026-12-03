import { Eye } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { gardenViewRoutePaths } from '@/features/ownership/constants/garden-view-route.constants';
import { viewGardenButtonClassNames as classNames } from './view-garden-button.styles';
import { viewGardenButtonTexts as texts } from './texts';

export type ViewGardenButtonProps = {
  grantId: string;
};

export const ViewGardenButton = ({ grantId }: ViewGardenButtonProps): ReactNode => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          aria-label={texts.label}
          className={classNames.button}
          nativeButton={false}
          render={<Link href={gardenViewRoutePaths.viewByGrantId(grantId)} />}
          size="icon"
          variant="outline"
        />
      }
    >
      <Eye aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent>{texts.label}</TooltipContent>
  </Tooltip>
);
