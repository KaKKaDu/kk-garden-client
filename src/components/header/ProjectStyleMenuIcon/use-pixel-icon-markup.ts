'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Nullable } from '@kk-garden/shared/types';
import {
  pixelIconPaths,
  type PixelIconName,
} from '@/features/pixel-icons/constants/pixel-icon.constants';
import { getLoggerService } from '@/services/logger/logger.container';
import { getPixelIconService } from '@/services/pixel-icon/pixel-icon.container';
import type { PixelIconMarkupResult } from '@/services/pixel-icon/pixel-icon.types';

type PixelIconMarkupState = {
  name: Nullable<PixelIconName>;
  markup: Nullable<string>;
};

export const usePixelIconMarkup = (name: PixelIconName): Nullable<string> => {
  const [markupState, setMarkupState] = useState<PixelIconMarkupState>({
    name: null,
    markup: null,
  });

  useEffect((): (() => void) => {
    let isActive: boolean = true;

    void getPixelIconService()
      .getMarkup(pixelIconPaths[name])
      .then((result: PixelIconMarkupResult): void => {
        if (!isActive) {
          return;
        }

        if (!result.success) {
          getLoggerService().report('pixelIcon.getMarkup', result);
          return;
        }

        setMarkupState({ name, markup: result.data?.markup ?? null });
      });

    return (): void => {
      isActive = false;
    };
  }, [name]);

  return useMemo(
    (): Nullable<string> => (markupState.name === name ? markupState.markup : null),
    [markupState, name],
  );
};
