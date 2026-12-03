'use client';

import { PixelIconRepository } from './pixel-icon.repository';
import { PixelIconService } from './pixel-icon.service';

const pixelIconRepository: PixelIconRepository = new PixelIconRepository();
const pixelIconService: PixelIconService = new PixelIconService(pixelIconRepository);

export const getPixelIconService = (): PixelIconService => pixelIconService;
