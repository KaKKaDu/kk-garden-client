'use client';

import { handleError } from '@kk-garden/shared/errors';
import type { PixelIconPath } from '@/features/pixel-icons/constants/pixel-icon.constants';
import type { PixelIconMarkupResult } from './pixel-icon.types';

export class PixelIconRepository {
  private readonly markupRequests: Map<PixelIconPath, Promise<PixelIconMarkupResult>> = new Map();

  public getMarkup(path: PixelIconPath): Promise<PixelIconMarkupResult> {
    const cachedRequest: Promise<PixelIconMarkupResult> | undefined = this.markupRequests.get(path);

    if (cachedRequest !== undefined) {
      return cachedRequest;
    }

    const request: Promise<PixelIconMarkupResult> = this.fetchMarkup(path);
    this.markupRequests.set(path, request);

    return request;
  }

  private async fetchMarkup(path: PixelIconPath): Promise<PixelIconMarkupResult> {
    try {
      const response: Response = await fetch(path);

      if (!response.ok) {
        throw new Error(`The pixel icon request failed (${response.status}).`);
      }

      const markup: string = await response.text();

      if (!markup.trimStart().startsWith('<svg')) {
        throw new Error(`The pixel icon at ${path} is not an SVG document.`);
      }

      return { success: true, data: { markup } };
    } catch (error: unknown) {
      this.markupRequests.delete(path);
      return handleError(error);
    }
  }
}
