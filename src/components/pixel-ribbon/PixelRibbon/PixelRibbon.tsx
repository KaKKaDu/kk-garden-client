import { useId, useMemo, type ReactElement } from 'react';
import {
  pixelRibbonPixelSize,
  pixelRibbonTileHeight,
  pixelRibbonTileRects,
  pixelRibbonTileTransform,
  pixelRibbonTileWidth,
} from './pixel-ribbon.constants';
import { pixelRibbonClassNames as classNames } from './pixel-ribbon.styles';
import type { PixelRibbonRect } from './pixel-ribbon.types';

export const PixelRibbon = (): ReactElement => {
  const patternId: string = useId();
  const patternFill: string = useMemo((): string => `url(#${patternId})`, [patternId]);

  return (
    <svg
      aria-hidden="true"
      className={classNames.root}
      focusable="false"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          height={pixelRibbonTileHeight * pixelRibbonPixelSize}
          id={patternId}
          patternUnits="userSpaceOnUse"
          width={pixelRibbonTileWidth * pixelRibbonPixelSize}
        >
          <g transform={pixelRibbonTileTransform}>
            {pixelRibbonTileRects.map((rect: PixelRibbonRect): ReactElement => (
              <rect
                fill={`var(--svg-${rect.tone})`}
                height={1}
                key={`${rect.x}-${rect.y}`}
                width={rect.width}
                x={rect.x}
                y={rect.y}
              />
            ))}
          </g>
        </pattern>
      </defs>
      <rect fill={patternFill} height="100%" width="100%" />
    </svg>
  );
};
