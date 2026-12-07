import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

type WithChildren = { children: ReactNode; strict?: boolean };
jest.unstable_mockModule('@/components/auth/AuthOnly/AuthOnly', () => ({
  AuthOnly: ({ children, strict }: WithChildren) => (
    <div data-auth-only={String(strict)}>{children}</div>
  ),
}));
jest.unstable_mockModule('@/components/header/Header', () => ({
  Header: () => <header>header</header>,
}));
jest.unstable_mockModule(
  '@/components/ownership/OwnershipCheckProvider/OwnershipCheckProvider',
  () => ({
    OwnershipCheckProvider: ({ children }: WithChildren) => (
      <div data-ownership-check="">{children}</div>
    ),
  }),
);

jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const { default: MainLayout } = await import('@/app/(main)/layout');
const { mainLayoutClassNames } = await import('@/app/(main)/main-layout.styles');

const html = renderToStaticMarkup(
  <MainLayout>
    <p>page content</p>
  </MainLayout>,
);

describe('MainLayout', () => {
  it('lets only signed-in users in, in strict mode', () => {
    expect(html.startsWith('<div data-auth-only="true">')).toBe(true);
  });

  it('checks ownership inside the auth guard', () => {
    expect(html.indexOf('data-ownership-check')).toBeGreaterThan(html.indexOf('data-auth-only'));
  });

  it('shows the header before the page content', () => {
    expect(html.indexOf('<header>')).toBeLessThan(html.indexOf('page content'));
    expect(html).toContain(
      `<div class="${mainLayoutClassNames.content}"><p>page content</p></div>`,
    );
  });

  it('adds five hidden ambient orbs', () => {
    const ambient = html.slice(html.indexOf('aria-hidden="true"'), html.indexOf('<header>'));

    expect(ambient.match(/<span/g)).toHaveLength(5);
  });

  it('adds the request time marker after the auth guard', () => {
    expect(html.endsWith('</div><span>marker</span>')).toBe(true);
    expect(html.indexOf('<span>marker</span>')).toBeGreaterThan(html.lastIndexOf('page content'));
  });
});
