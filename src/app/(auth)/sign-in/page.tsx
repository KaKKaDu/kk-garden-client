import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SignInView } from '@/components/sign-in/SignInView/SignInView';
import { getMetadataService } from '@/services/metadata/metadata.container';

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataService().formPageMeta('signIn');
}

export default function SignInPage(): ReactNode {
  return <SignInView />;
}
