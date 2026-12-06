import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/ownership/OwnershipStatusOnly/OwnershipStatusOnly', () => ({
  OwnershipStatusOnly: ({ status, children }: { status: string; children: ReactNode }) => (
    <section data-status={status}>{children}</section>
  ),
}));
const stub = (name: string) => {
  const Stub = () => <i>{name}</i>;
  Stub.displayName = name;
  return Stub;
};
jest.unstable_mockModule('@/components/ownership/AssignedGardenView/AssignedGardenView', () => ({
  AssignedGardenView: stub('assigned-view'),
}));
jest.unstable_mockModule(
  '@/components/ownership/NotAssignedAccountBlock/NotAssignedAccountBlock',
  () => ({ NotAssignedAccountBlock: stub('not-assigned-block') }),
);
jest.unstable_mockModule('@/components/ownership/OwnershipCheckError/OwnershipCheckError', () => ({
  OwnershipCheckError: stub('check-error'),
}));
jest.unstable_mockModule(
  '@/components/ownership/OwnershipCheckLoading/OwnershipCheckLoading',
  () => ({ OwnershipCheckLoading: stub('check-loading') }),
);
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: stub('request-time-marker'),
}));

const { default: Home, generateMetadata } = await import('@/app/(main)/page');

describe('Home page', () => {
  it('forms the metadata of the home page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'home' });
    expect(formPageMeta).toHaveBeenCalledWith('home');
  });

  it('has one block for each ownership status, in order', () => {
    const html = renderToStaticMarkup(<Home />);

    expect([...html.matchAll(/data-status="([a-z-]+)"/g)].map((match) => match[1])).toEqual([
      'loading',
      'error',
      'not-assigned',
      'assigned',
    ]);
  });

  it('puts the matching view in each status block', () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html).toContain('<section data-status="loading"><i>check-loading</i></section>');
    expect(html).toContain('<section data-status="assigned"><i>assigned-view</i></section>');
  });

  it('adds the request-time marker after the main content', () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html.endsWith('</main><i>request-time-marker</i>')).toBe(true);
  });
});
