import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { VerificationView } from '@/components/verification/VerificationView/VerificationView';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('verification');
}

export default function VerificationPage(): ReactNode {
  return <VerificationView />;
}
