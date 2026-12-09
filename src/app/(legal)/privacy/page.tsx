import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PrivacyPolicyView } from '@/components/legal/PrivacyPolicyView/PrivacyPolicyView';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('privacy');
}

export default function PrivacyPage(): ReactNode {
  return <PrivacyPolicyView />;
}
