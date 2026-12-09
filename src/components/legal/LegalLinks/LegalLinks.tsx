import Link from 'next/link';
import type { ReactNode } from 'react';
import { aboutRoutePaths } from '@/features/about/constants/about-route.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';
import { legalLinksClassNames as classNames } from './legal-links.styles';
import { legalLinksTexts as texts } from './texts';

export const LegalLinks = (): ReactNode => (
  <nav aria-label={texts.navigationLabel} className={classNames.nav}>
    <Link className={classNames.link} href={aboutRoutePaths.about}>
      {texts.about}
    </Link>
    <span aria-hidden="true" className={classNames.separator}>
      {texts.separator}
    </span>
    <Link className={classNames.link} href={legalRoutePaths.privacy}>
      {texts.privacy}
    </Link>
    <span aria-hidden="true" className={classNames.separator}>
      {texts.separator}
    </span>
    <Link className={classNames.link} href={legalRoutePaths.terms}>
      {texts.terms}
    </Link>
  </nav>
);
