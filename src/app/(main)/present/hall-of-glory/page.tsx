import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { HallOfGloryView } from '@/components/gift-payment/HallOfGloryView/HallOfGloryView/HallOfGloryView';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('hallOfGlory');
}

export default function HallOfGloryPage(): ReactNode {
  return (
    <>
      <HallOfGloryView />
      <RequestTimeMarker />
    </>
  );
}
