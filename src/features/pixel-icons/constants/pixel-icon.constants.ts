export const pixelIconPaths = {
  profile: '/profile.svg',
  brush: '/brush.svg',
  logo: '/logo.svg',
  certificate: '/certificate.svg',
  certificateLarge: '/certificate-large.svg',
  certificateFrame: '/certificate-frame.svg',
  list: '/list.svg',
  gift: '/gift.svg',
  trophy: '/trophy.svg',
  settings: '/settings.svg',
} as const;

export type PixelIconName = keyof typeof pixelIconPaths;

export type PixelIconPath = (typeof pixelIconPaths)[PixelIconName];
