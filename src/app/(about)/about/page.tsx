import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AboutView } from '@/components/about/AboutView/AboutView';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('about');
}

export default function AboutPage(): ReactNode {
  return <AboutView />;
}
