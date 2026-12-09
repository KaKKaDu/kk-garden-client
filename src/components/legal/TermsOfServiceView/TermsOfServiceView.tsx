import type { ReactNode } from 'react';
import type { LegalDocumentSection } from '@/features/legal/types/legal-document.types';
import { LegalDocument } from '../LegalDocument/LegalDocument';
import { termsOfServiceViewTexts as texts } from './texts';

const sections: readonly LegalDocumentSection[] = Object.values(texts.sections);

export const TermsOfServiceView = (): ReactNode => (
  <LegalDocument intro={texts.intro} sections={sections} title={texts.title} />
);
