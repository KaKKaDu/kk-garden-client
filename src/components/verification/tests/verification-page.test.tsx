import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/verification/VerificationView/VerificationView', () => ({
  VerificationView: () => <main>verification view</main>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const page = await import('@/app/(main)/verification/page');

describe('VerificationPage', () => {
  it('forms the metadata of the verification page', async () => {
    expect(await page.generateMetadata()).toEqual({ title: 'verification' });
  });

  it('renders the verification view and the request time marker', () => {
    expect(renderToStaticMarkup(<page.default />)).toBe(
      '<main>verification view</main><span>marker</span>',
    );
  });
});
