'use client';

import { useMemo, type ReactNode } from 'react';
import type { Nullable } from '@kk-garden/shared/types';
import type { PixelIconName } from '@/features/pixel-icons/constants/pixel-icon.constants';
import { usePixelIconMarkup } from '@/features/pixel-icons/hooks/use-pixel-icon-markup';
import { getProjectStyleMenuIconClassName } from './project-style-menu-icon.styles';

type ProjectStyleMenuIconProps = {
  className?: string;
  name: PixelIconName;
};

type PixelIconInnerHtml = {
  __html: string;
};

export const ProjectStyleMenuIcon = ({ className, name }: ProjectStyleMenuIconProps): ReactNode => {
  const markup: Nullable<string> = usePixelIconMarkup(name);
  const iconClassName: string = useMemo(
    (): string => getProjectStyleMenuIconClassName(className),
    [className],
  );
  const innerHtml: PixelIconInnerHtml | undefined = useMemo(
    (): PixelIconInnerHtml | undefined =>
      markup === null || markup === undefined ? undefined : { __html: markup },
    [markup],
  );

  return <span aria-hidden="true" className={iconClassName} dangerouslySetInnerHTML={innerHtml} />;
};
