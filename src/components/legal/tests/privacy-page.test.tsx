import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/legal/PrivacyPolicyView/PrivacyPolicyView', () => ({
  PrivacyPolicyView: () => <main>privacy view</main>,
}));

const { default: PrivacyPage, generateMetadata } = await import('@/app/(legal)/privacy/page');

describe('PrivacyPage', () => {
  it('forms the metadata of the privacy page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'privacy' });
    expect(formPageMeta).toHaveBeenCalledWith('privacy');
  });

  it('renders the privacy view without any sign-in guard', () => {
    expect(renderToStaticMarkup(<PrivacyPage />)).toBe('<main>privacy view</main>');
  });
});
