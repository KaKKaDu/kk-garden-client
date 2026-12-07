import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formSharedGardenMeta = jest.fn(async (grantId: string) => ({ title: `garden ${grantId}` }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formSharedGardenMeta }),
}));
jest.unstable_mockModule('@/components/ownership/SharedGardenAccess/SharedGardenAccess', () => ({
  SharedGardenAccess: ({ grantId }: { grantId: string }) => <main>{grantId}</main>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const page = await import('@/app/(shared-view)/view/[grantId]/page');
const params = Promise.resolve({ grantId: 'grant-1' });

describe('shared garden page', () => {
  it('forms the metadata from the grant id', async () => {
    expect(await page.generateMetadata({ params })).toEqual({ title: 'garden grant-1' });
    expect(formSharedGardenMeta).toHaveBeenCalledWith('grant-1');
  });

  it('renders the shared garden for the grant and the request time marker', async () => {
    expect(renderToStaticMarkup(await page.default({ params }))).toBe(
      '<main>grant-1</main><span>marker</span>',
    );
  });
});
