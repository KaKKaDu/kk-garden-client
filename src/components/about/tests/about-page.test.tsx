import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/about/AboutView/AboutView', () => ({
  AboutView: () => <main>about view</main>,
}));

const { default: AboutPage, generateMetadata } = await import('@/app/(about)/about/page');

describe('AboutPage', () => {
  it('forms the metadata of the about page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'about' });
    expect(formPageMeta).toHaveBeenCalledWith('about');
  });

  it('renders the about view without any sign-in guard', () => {
    expect(renderToStaticMarkup(<AboutPage />)).toBe('<main>about view</main>');
  });
});
