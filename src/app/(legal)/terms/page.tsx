import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { TermsOfServiceView } from '@/components/legal/TermsOfServiceView/TermsOfServiceView';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('terms');
}

export default function TermsPage(): ReactNode {
  return <TermsOfServiceView />;
}
