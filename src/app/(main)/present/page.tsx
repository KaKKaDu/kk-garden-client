import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PresentView } from '@/components/gift-payment/PresentView/PresentView';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('present');
}

export default function PresentPage(): ReactNode {
  return (
    <>
      <PresentView />
      <RequestTimeMarker />
    </>
  );
}
