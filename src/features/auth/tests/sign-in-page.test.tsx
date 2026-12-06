import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/sign-in/SignInView/SignInView', () => ({
  SignInView: () => <main>sign-in view</main>,
}));

const { default: SignInPage, generateMetadata } = await import('@/app/(auth)/sign-in/page');

describe('SignInPage', () => {
  it('forms the metadata of the sign-in page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'signIn' });
    expect(formPageMeta).toHaveBeenCalledWith('signIn');
  });

  it('renders the sign-in view', () => {
    expect(renderToStaticMarkup(<SignInPage />)).toBe('<main>sign-in view</main>');
  });
});
