import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/payment/PaymentView/PaymentView', () => ({
  PaymentView: () => <main>payment view</main>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const { default: PaymentPage, generateMetadata } = await import('@/app/(main)/payment/page');

describe('PaymentPage', () => {
  it('forms the metadata of the payment page', async () => {
    expect(await generateMetadata()).toEqual({ title: 'payment' });
    expect(formPageMeta).toHaveBeenCalledWith('payment');
  });

  it('renders the payment view and the request time marker', () => {
    expect(renderToStaticMarkup(<PaymentPage />)).toBe(
      '<main>payment view</main><span>marker</span>',
    );
  });
});
