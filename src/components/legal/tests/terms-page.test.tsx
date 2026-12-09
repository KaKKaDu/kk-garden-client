import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/legal/TermsOfServiceView/TermsOfServiceView', () => ({
  TermsOfServiceView: () => <main>terms view</main>,
}));

const { default: TermsPage, generateMetadata } = await import('@/app/(legal)/terms/page');

describe('TermsPage', () => {
  it('forms the metadata of the terms page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'terms' });
    expect(formPageMeta).toHaveBeenCalledWith('terms');
  });

  it('renders the terms view without any sign-in guard', () => {
    expect(renderToStaticMarkup(<TermsPage />)).toBe('<main>terms view</main>');
  });
});
