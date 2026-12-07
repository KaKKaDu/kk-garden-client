import { describe, expect, it, jest } from '@jest/globals';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const formPageMeta = jest.fn(async (slug: string) => ({ title: slug }));
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formPageMeta }),
}));
jest.unstable_mockModule('@/components/ownership/OwnershipStatusOnly/OwnershipStatusOnly', () => ({
  OwnershipStatusOnly: ({ status, children }: { status: string; children: ReactNode }) => (
    <section data-status={status}>{children}</section>
  ),
}));
jest.unstable_mockModule(
  '@/components/ownership/AssignedAccountBlock/AssignedAccountBlock',
  () => ({
    AssignedAccountBlock: () => <p>assigned block</p>,
  }),
);
jest.unstable_mockModule('@/components/assignment/AssignmentFlow/AssignmentFlow', () => ({
  AssignmentFlow: () => <p>assignment flow</p>,
}));
jest.unstable_mockModule('@/components/metadata/RequestTimeMarker/RequestTimeMarker', () => ({
  RequestTimeMarker: () => <span>marker</span>,
}));

const page = await import('@/app/(main)/assign/page');

describe('AssignPage', () => {
  it('forms the metadata of the assignment page', async () => {
    expect(await page.generateMetadata()).toEqual({ title: 'assign' });
  });

  it('is not rendered instantly', () => {
    expect(page.instant).toBe(false);
  });

  it('shows the flow to accounts without a garden and the assigned block to owners', () => {
    const html = renderToStaticMarkup(<page.default />);

    expect(html).toContain('<section data-status="not-assigned"><p>assignment flow</p></section>');
    expect(html).toContain('<section data-status="assigned"><p>assigned block</p></section>');
    expect(html.endsWith('<span>marker</span>')).toBe(true);
  });
});
