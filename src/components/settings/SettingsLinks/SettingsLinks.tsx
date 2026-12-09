import Link from 'next/link';
import { Info, ScrollText, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { aboutRoutePaths } from '@/features/about/constants/about-route.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';
import { settingsLinksClassNames as classNames } from './settings-links.styles';
import { settingsLinksTexts as texts } from './texts';

export const SettingsLinks = (): ReactNode => (
  <nav aria-label={texts.navigationLabel}>
    <ul className={classNames.list}>
      <li>
        <Link className={classNames.link} href={legalRoutePaths.privacy}>
          <ShieldCheck aria-hidden="true" className={classNames.icon} />
          {texts.privacy}
        </Link>
      </li>
      <li>
        <Link className={classNames.link} href={legalRoutePaths.terms}>
          <ScrollText aria-hidden="true" className={classNames.icon} />
          {texts.terms}
        </Link>
      </li>
      <li>
        <Link className={classNames.link} href={aboutRoutePaths.about}>
          <Info aria-hidden="true" className={classNames.icon} />
          {texts.about}
        </Link>
      </li>
    </ul>
  </nav>
);
