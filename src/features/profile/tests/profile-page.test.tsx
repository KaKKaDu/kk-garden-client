import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/profile/ProfileEditForm/ProfileEditForm', () => ({
  ProfileEditForm: () => <form>profile form</form>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const { default: EditProfilePage, generateMetadata } = await import('@/app/(main)/profile/page');

describe('EditProfilePage', () => {
  it('forms the metadata of the profile page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'profile' });
    expect(formPageMeta).toHaveBeenCalledWith('profile');
  });

  it('renders the form inside main, then the request time marker', () => {
    expect(renderToStaticMarkup(<EditProfilePage />)).toMatch(
      /^<main class="[^"]*"><form>profile form<\/form><\/main><span>marker<\/span>$/,
    );
  });
});
