import type { ReactNode } from 'react';
import { VerificationCheckItem } from '../VerificationCheckItem/VerificationCheckItem';
import { verificationCheckListClassNames as classNames } from './verification-check-list.styles';
import { verificationCheckListTexts as texts } from './texts';
import type { VerificationCheckViewModel } from './verification-check-list.types';

type VerificationCheckListProps = {
  checks: VerificationCheckViewModel[];
};

export const VerificationCheckList = ({ checks }: VerificationCheckListProps): ReactNode => (
  <section aria-label={texts.sectionLabel} className={classNames.section}>
    <h2 className={classNames.title}>{texts.title}</h2>
    <ul className={classNames.list}>
      {checks.map((check: VerificationCheckViewModel) => (
        <VerificationCheckItem check={check} key={check.key} />
      ))}
    </ul>
  </section>
);
