import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AccountDeletionDangerZone } from '@/components/profile/AccountDeletionDangerZone/AccountDeletionDangerZone';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';
import { profilePageClassNames } from '../profile-page.styles';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('deleteAccount');
}

export default function DeleteAccountPage(): ReactNode {
  return (
    <>
      <main className={profilePageClassNames.main}>
        <AccountDeletionDangerZone />
      </main>
      <RequestTimeMarker />
    </>
  );
}
