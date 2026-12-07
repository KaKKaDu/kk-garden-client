import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/gift-payment/PresentView/PresentView', () => ({
  PresentView: () => <main>present view</main>,
}));
jest.unstable_mockModule('@/components/gift-payment/HallOfGloryView/HallOfGloryView', () => ({
  HallOfGloryView: () => <main>hall view</main>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const presentPage = await import('@/app/(main)/present/page');
const hallPage = await import('@/app/(main)/present/hall-of-glory/page');

describe('gift pages', () => {
  it('forms the metadata of the gift page', async () => {
    expect(await presentPage.generateMetadata()).toEqual({ title: 'present' });
  });

  it('renders the gift view and the request time marker', () => {
    expect(renderToStaticMarkup(<presentPage.default />)).toBe(
      '<main>present view</main><span>marker</span>',
    );
  });

  it('forms the metadata of the Hall of Glory', async () => {
    expect(await hallPage.generateMetadata()).toEqual({ title: 'hallOfGlory' });
  });

  it('renders the Hall of Glory view and the request time marker', () => {
    expect(renderToStaticMarkup(<hallPage.default />)).toBe(
      '<main>hall view</main><span>marker</span>',
    );
  });
});
