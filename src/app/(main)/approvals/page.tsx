import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ApprovalsPage } from '@/components/approvals/ApprovalsPage/ApprovalsPage';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('approvals');
}

export default function Page(): ReactNode {
  return (
    <>
      <ApprovalsPage />
      <RequestTimeMarker />
    </>
  );
}
