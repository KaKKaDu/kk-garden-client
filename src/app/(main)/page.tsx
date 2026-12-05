import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { OwnershipStatusOnly } from '@/components/ownership/OwnershipStatusOnly/OwnershipStatusOnly';
import { AssignedGardenView } from '@/components/ownership/AssignedGardenView/AssignedGardenView';
import { NotAssignedAccountBlock } from '@/components/ownership/NotAssignedAccountBlock/NotAssignedAccountBlock';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';
import { mainPageClassNames } from './main-page.styles';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('home');
}

export default function Home(): ReactNode {
  return (
    <>
      <main className={mainPageClassNames.main}>
        <OwnershipStatusOnly status="not-assigned">
          <NotAssignedAccountBlock />
        </OwnershipStatusOnly>
        <OwnershipStatusOnly status="assigned">
          <AssignedGardenView />
        </OwnershipStatusOnly>
      </main>
      <RequestTimeMarker />
    </>
  );
}
