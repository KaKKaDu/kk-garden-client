import type { ReactNode } from 'react';
import { AccountDeletionDangerZone } from '@/components/profile/AccountDeletionDangerZone/AccountDeletionDangerZone';
import { profilePageClassNames } from '../profile-page.styles';

export default function DeleteAccountPage(): ReactNode {
  return (
    <main className={profilePageClassNames.main}>
      <AccountDeletionDangerZone />
    </main>
  );
}
