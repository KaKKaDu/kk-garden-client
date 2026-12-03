import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { hallOfGloryRedirectClassNames as classNames } from './hall-of-glory-redirect.styles';
import { hallOfGloryRedirectTexts as texts } from './texts';

export const HallOfGloryRedirect = (): ReactNode => (
  <Link className={classNames.link} href={giftPaymentRoutePaths.hallOfGlory}>
    <span className={classNames.content}>
      <ProjectStyleMenuIcon className={classNames.icon} name="trophy" />
      <span className={classNames.label}>{texts.label}</span>
      <ArrowRight aria-hidden="true" className={classNames.arrow} />
    </span>
  </Link>
);
