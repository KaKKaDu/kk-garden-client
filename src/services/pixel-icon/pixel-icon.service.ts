'use client';

import type { PixelIconPath } from '@/features/pixel-icons/constants/pixel-icon.constants';
import type { PixelIconRepository } from './pixel-icon.repository';
import type { PixelIconMarkupResult } from './pixel-icon.types';

export class PixelIconService {
  public constructor(private readonly pixelIconRepository: PixelIconRepository) {}

  public getMarkup(path: PixelIconPath): Promise<PixelIconMarkupResult> {
    return this.pixelIconRepository.getMarkup(path);
  }
}
