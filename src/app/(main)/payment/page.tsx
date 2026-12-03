import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PaymentView } from '@/components/payment/PaymentView/PaymentView';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('payment');
}

export default function PaymentPage(): ReactNode {
  return (
    <>
      <PaymentView />
      <RequestTimeMarker />
    </>
  );
}
