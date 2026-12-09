import type { ReactNode } from 'react';
import { BrandMark } from '@/components/brand-mark/BrandMark/BrandMark';
import { LegalLinks } from '@/components/legal/LegalLinks/LegalLinks';
import { SignInTabs } from '../SignInTabs/SignInTabs';
import { signInViewClassNames as classNames } from './sign-in-view.styles';
import { signInViewTexts as texts } from './texts';

export const SignInView = (): ReactNode => (
  <main className={classNames.main}>
    <div className={classNames.card}>
      <aside className={classNames.aside}>
        <div className={classNames.topDecoration} />
        <div className={classNames.bottomDecoration} />
        <div className={classNames.brandRow}>
          <BrandMark size="large" />
          <span className={classNames.brandName}>{texts.brand}</span>
        </div>
        <div className={classNames.brandCopy}>
          <p className={classNames.eyebrow}>{texts.eyebrow}</p>
          <h2 className={classNames.headline}>{texts.headline}</h2>
          <p className={classNames.description}>{texts.description}</p>
        </div>
        <p className={classNames.tagline}>{texts.tagline}</p>
      </aside>

      <section className={classNames.content}>
        <div className={classNames.contentColumn}>
          <div className={classNames.mobileBrand}>
            <BrandMark size="medium" />
            <span>{texts.brand}</span>
          </div>

          <SignInTabs />

          <div className={classNames.legal}>
            <p className={classNames.disclaimer}>{texts.disclaimer}</p>
            <LegalLinks />
          </div>
        </div>
      </section>
    </div>
  </main>
);
