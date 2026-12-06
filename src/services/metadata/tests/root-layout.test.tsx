import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const rootMeta = { title: { absolute: '2k-garden' } };
const formRootMeta = jest.fn(() => rootMeta);
type WithChildren = { children: ReactNode };
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formRootMeta }),
}));
jest.unstable_mockModule('@/components/providers/AccentThemeProvider/AccentThemeProvider', () => ({
  AccentThemeProvider: ({ children }: WithChildren) => <div data-accent="">{children}</div>,
}));
jest.unstable_mockModule('@/components/ui/tooltip', () => ({
  TooltipProvider: ({ children }: WithChildren) => <div data-tooltips="">{children}</div>,
}));

const { default: RootLayout, metadata } = await import('@/app/layout');
const { rootLayoutClassNames } = await import('@/app/root-layout.styles');

const html = renderToStaticMarkup(
  <RootLayout>
    <p>app</p>
  </RootLayout>,
);

describe('RootLayout', () => {
  it('takes the root metadata from the metadata service once', () => {
    expect(metadata).toBe(rootMeta);
    expect(formRootMeta).toHaveBeenCalledTimes(1);
  });

  it('renders an English html element with the root classes', () => {
    expect(html).toContain(`<html lang="en" class="${rootLayoutClassNames.html}">`);
    expect(html).toContain(`<body class="${rootLayoutClassNames.body}">`);
  });

  it('wraps the app in the accent theme and then the tooltip provider', () => {
    expect(html).toContain('<div data-accent=""><div data-tooltips=""><p>app</p></div></div>');
  });
});
