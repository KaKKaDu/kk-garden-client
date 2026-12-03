import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AssignedAccountOnly } from '@/components/ownership/AssignedAccountOnly';
import { AssignedAccountBlock } from '@/components/ownership/AssignedAccountBlock/AssignedAccountBlock';
import { NotAssignedAccountOnly } from '@/components/ownership/NotAssignedAccountOnly';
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
        <NotAssignedAccountOnly>
          <AssignmentFlow />
        </NotAssignedAccountOnly>
        <AssignedAccountOnly>
          <AssignedAccountBlock />
        </AssignedAccountOnly>
      </main>
      <RequestTimeMarker />
    </>
  );
}
