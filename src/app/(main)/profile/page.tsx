import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ProfileEditForm } from '@/components/profile/ProfileEditForm/ProfileEditForm';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { getMetadataService } from '@/services/metadata/metadata.container';
import { profilePageClassNames } from './profile-page.styles';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('profile');
}

export default function EditProfilePage(): ReactNode {
  return (
    <>
      <main className={profilePageClassNames.main}>
        <ProfileEditForm />
      </main>
      <RequestTimeMarker />
    </>
  );
}
