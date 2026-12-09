import Link from 'next/link';
import type { ReactNode } from 'react';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { BrandMark } from '../BrandMark/BrandMark';
import { brandHomeLinkClassNames as classNames } from './brand-home-link.styles';
import { brandHomeLinkTexts as texts } from './texts';

export const BrandHomeLink = (): ReactNode => (
  <Link className={classNames.link} href={authRoutePaths.main}>
    <BrandMark interactive size="medium" />
    <span>{texts.brand}</span>
  </Link>
);
