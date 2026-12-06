import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

jest.unstable_mockModule('@/components/auth/NoAuthOnly/NoAuthOnly', () => ({
  NoAuthOnly: ({ children, strict }: { children: ReactNode; strict?: boolean }) => (
    <div data-no-auth-only={String(strict)}>{children}</div>
  ),
}));

const { default: AuthLayout } = await import('@/app/(auth)/layout');

describe('AuthLayout', () => {
  it('shows its pages only to signed-out visitors, in strict mode', () => {
    expect(renderToStaticMarkup(<AuthLayout>page</AuthLayout>)).toBe(
      '<div data-no-auth-only="true">page</div>',
    );
  });

  it('renders the page inside the guard unchanged', () => {
    expect(
      renderToStaticMarkup(
        <AuthLayout>
          <main>sign in</main>
        </AuthLayout>,
      ),
    ).toContain('<main>sign in</main>');
  });
});
