import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

jest.unstable_mockModule('@/components/auth/AuthOnly/AuthOnly', () => ({
  AuthOnly: ({ children, strict }: { children: ReactNode; strict?: boolean }) => (
    <div data-auth-only={String(strict)}>{children}</div>
  ),
}));

jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const { default: SharedViewLayout } = await import('@/app/(shared-view)/layout');

describe('SharedViewLayout', () => {
  it('shows shared gardens only to signed-in visitors, in strict mode', () => {
    expect(renderToStaticMarkup(<SharedViewLayout>garden</SharedViewLayout>)).toBe(
      '<div data-auth-only="true">garden</div><span>marker</span>',
    );
  });

  it('adds the request time marker outside the auth guard', () => {
    expect(renderToStaticMarkup(<SharedViewLayout>garden</SharedViewLayout>)).toMatch(
      /<\/div><span>marker<\/span>$/,
    );
  });

  it('renders the page inside the guard unchanged', () => {
    expect(
      renderToStaticMarkup(
        <SharedViewLayout>
          <main>shared</main>
        </SharedViewLayout>,
      ),
    ).toContain('<main>shared</main>');
  });
});
