import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule(
  '@/components/profile/AccountDeletionDangerZone/AccountDeletionDangerZone',
  () => ({ AccountDeletionDangerZone: () => <section>danger zone</section> }),
);
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const page = await import('@/app/(main)/profile/delete-account/page');

describe('delete account page', () => {
  it('forms the metadata of the delete account page', async () => {
    expect(await page.generateMetadata()).toEqual({ title: 'deleteAccount' });
  });

  it('renders the danger zone in the main area and the request time marker', () => {
    const markup = renderToStaticMarkup(<page.default />);

    expect(markup).toMatch(
      /^<main[^>]*><section>danger zone<\/section><\/main><span>marker<\/span>$/,
    );
  });
});
