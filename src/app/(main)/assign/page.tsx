import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { OwnershipStatusOnly } from '@/components/ownership/OwnershipStatusOnly/OwnershipStatusOnly';
import { AssignedAccountBlock } from '@/components/ownership/AssignedAccountBlock/AssignedAccountBlock';
import { AssignmentFlow } from '@/components/assignment/AssignmentFlow/AssignmentFlow';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';
import { assignPageClassNames } from './assign-page.styles';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('assign');
}

export const instant = false;

export default function AssignPage(): ReactNode {
  return (
    <>
      <main className={assignPageClassNames.main}>
        <OwnershipStatusOnly status="not-assigned">
          <AssignmentFlow />
        </OwnershipStatusOnly>
        <OwnershipStatusOnly status="assigned">
          <AssignedAccountBlock />
        </OwnershipStatusOnly>
      </main>
      <RequestTimeMarker />
    </>
  );
}
