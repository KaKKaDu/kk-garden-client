import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SharedGardenAccess } from '@/components/ownership/SharedGardenAccess/SharedGardenAccess';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';

type SharedGardenPageProps = {
  params: Promise<{ grantId: string }>;
};

export async function generateMetadata({ params }: SharedGardenPageProps): Promise<Metadata> {
  const { grantId } = await params;
  return getMetadataService().formSharedGardenMeta(grantId);
}

export default async function SharedGardenPage({
  params,
}: SharedGardenPageProps): Promise<ReactNode> {
  const { grantId } = await params;
  return (
    <>
      <SharedGardenAccess grantId={grantId} />
      <RequestTimeMarker />
    </>
  );
}
