import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AssignedAccountOnly } from '@/components/ownership/AssignedAccountOnly';
import { AssignedGardenView } from '@/components/ownership/AssignedGardenView/AssignedGardenView';
import { NotAssignedAccountOnly } from '@/components/ownership/NotAssignedAccountOnly';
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
        <NotAssignedAccountOnly>
          <NotAssignedAccountBlock />
        </NotAssignedAccountOnly>
        <AssignedAccountOnly>
          <AssignedGardenView />
        </AssignedAccountOnly>
      </main>
      <RequestTimeMarker />
    </>
  );
}
