import type { ReactNode } from 'react';
import type { LegalDocumentSection } from '@/features/legal/types/legal-document.types';
import { LegalDocument } from '../LegalDocument/LegalDocument';
import { privacyPolicyViewTexts as texts } from './texts';

const sections: readonly LegalDocumentSection[] = Object.values(texts.sections);

export const PrivacyPolicyView = (): ReactNode => (
  <LegalDocument intro={texts.intro} sections={sections} title={texts.title} />
);
