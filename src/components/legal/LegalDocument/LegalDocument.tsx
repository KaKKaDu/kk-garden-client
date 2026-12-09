import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandMark } from '@/components/brand-mark/BrandMark/BrandMark';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import type { LegalDocumentSection } from '@/features/legal/types/legal-document.types';
import { LegalLinks } from '../LegalLinks/LegalLinks';
import { legalDocumentClassNames as classNames } from './legal-document.styles';
import { legalDocumentTexts as texts } from './texts';

type LegalDocumentProps = {
  title: string;
  intro: string;
  sections: readonly LegalDocumentSection[];
};

export const LegalDocument = ({ title, intro, sections }: LegalDocumentProps): ReactNode => (
  <main className={classNames.main}>
    <article className={classNames.card}>
      <header className={classNames.header}>
        <Link className={classNames.brandLink} href={authRoutePaths.main}>
          <BrandMark size="medium" />
          <span>{texts.brand}</span>
        </Link>
        <h1 className={classNames.title}>{title}</h1>
        <p className={classNames.updated}>{texts.lastUpdated(legalContact.lastUpdated)}</p>
        <p className={classNames.intro}>{intro}</p>
      </header>

      {sections.map((section: LegalDocumentSection): ReactNode => (
        <section key={section.heading} className={classNames.section}>
          <h2 className={classNames.sectionHeading}>{section.heading}</h2>
          {section.paragraphs.map((paragraph: string): ReactNode => (
            <p key={paragraph} className={classNames.paragraph}>
              {paragraph}
            </p>
          ))}
          {section.items === undefined ? null : (
            <ul className={classNames.list}>
              {section.items.map((item: string): ReactNode => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <footer className={classNames.footer}>
        <p className={classNames.contact}>
          {texts.contactPrompt}{' '}
          <a className={classNames.contactLink} href={`mailto:${legalContact.email}`}>
            {legalContact.email}
          </a>
        </p>
        <div className={classNames.footerNavigation}>
          <LegalLinks />
        </div>
      </footer>
    </article>
  </main>
);
