import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/approvals/ApprovalsPage/ApprovalsPage', () => ({
  ApprovalsPage: () => <main>approvals</main>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const page = await import('@/app/(main)/approvals/page');

describe('approvals page', () => {
  it('forms the metadata of the approvals page', async () => {
    expect(await page.generateMetadata()).toEqual({ title: 'approvals' });
  });

  it('renders the approvals view and the request time marker', () => {
    expect(renderToStaticMarkup(<page.default />)).toBe(
      '<main>approvals</main><span>marker</span>',
    );
  });
});
