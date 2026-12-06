import { describe, expect, it, jest } from '@jest/globals';

const entries = [{ url: 'https://garden.test/' }];
const formSitemap = jest.fn(() => entries);
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formSitemap }),
}));

const { default: sitemap } = await import('@/app/sitemap');

describe('sitemap', () => {
  it('returns the sitemap of the metadata service', () => {
    expect(sitemap()).toBe(entries);
    expect(formSitemap).toHaveBeenCalledTimes(1);
  });

  it('returns an empty sitemap when the service has none', () => {
    formSitemap.mockReturnValueOnce([]);

    expect(sitemap()).toEqual([]);
  });
});
