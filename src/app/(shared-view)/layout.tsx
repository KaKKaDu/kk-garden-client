import type { ReactNode } from 'react';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';
import { AuthOnly } from '@/components/auth/AuthOnly/AuthOnly';

type SharedViewLayoutProps = {
  children: ReactNode;
};

export default function SharedViewLayout({ children }: SharedViewLayoutProps): ReactNode {
  return (
    <>
      <AuthOnly strict>{children}</AuthOnly>
      <RequestTimeMarker />
    </>
  );
}
