import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark/BrandMark/BrandMark';
import { LegalLinks } from '@/components/legal/LegalLinks/LegalLinks';
import { Button } from '@/components/ui/button';
import type { AboutFeature } from '@/features/about/types/about-feature.types';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { aboutViewClassNames as classNames } from './about-view.styles';
import { aboutViewTexts as texts } from './texts';

const features: readonly AboutFeature[] = Object.values(texts.features);

export const AboutView = (): ReactNode => (
  <main className={classNames.main}>
    <article className={classNames.card}>
      <header className={classNames.header}>
        <div className={classNames.brandRow}>
          <BrandMark size="large" />
          <h1 className={classNames.brandName}>{texts.brand}</h1>
        </div>
        <section className={classNames.intro}>
          <h2 className={classNames.introTitle}>{texts.introTitle}</h2>
          <p className={classNames.summary}>{texts.summary}</p>
        </section>
      </header>

      <ul className={classNames.features}>
        {features.map((feature: AboutFeature): ReactNode => (
          <li key={feature.title} className={classNames.feature}>
            <h2 className={classNames.featureTitle}>{feature.title}</h2>
            <p className={classNames.featureDescription}>{feature.description}</p>
          </li>
        ))}
      </ul>

      <div className={classNames.notes}>
        <p className={classNames.note}>{texts.dataUse}</p>
        <p className={classNames.note}>{texts.projectNote}</p>
      </div>

      <Button
        className={classNames.signIn}
        nativeButton={false}
        render={<Link href={authRoutePaths.signIn} />}
      >
        {texts.signIn}
        <ArrowRight aria-hidden="true" data-icon="inline-end" />
      </Button>

      <footer className={classNames.footer}>
        <LegalLinks />
      </footer>
    </article>
  </main>
);
