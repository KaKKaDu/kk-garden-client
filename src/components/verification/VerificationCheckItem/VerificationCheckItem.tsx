'use client';

import type { OwnershipVerificationStatus } from '@kk-garden/shared/types';
import { CheckCircle2, ChevronDown, Minus, X, type LucideIcon } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import {
  getVerificationCheckItemClassName,
  getVerificationCheckItemIconClassName,
  getVerificationCheckItemStatusClassName,
  verificationCheckItemClassNames as classNames,
} from './verification-check-item.styles';
import { verificationCheckDescriptions, verificationCheckItemTexts as texts } from './texts';
import type { VerificationCheckViewModel } from '../VerificationCheckList/verification-check-list.types';

type VerificationCheckItemProps = {
  check: VerificationCheckViewModel;
};

const verificationStatusIcons: Record<OwnershipVerificationStatus, LucideIcon> = {
  success: CheckCircle2,
  failed: X,
  blocked: Minus,
};

export const VerificationCheckItem = ({ check }: VerificationCheckItemProps): ReactNode => {
  const status: OwnershipVerificationStatus = check.point.status;
  const statusClassName: string = useMemo(
    (): string => getVerificationCheckItemClassName(status),
    [status],
  );
  const iconClassName: string = useMemo(
    (): string => getVerificationCheckItemIconClassName(status),
    [status],
  );
  const statusLabelClassName: string = useMemo(
    (): string => getVerificationCheckItemStatusClassName(status),
    [status],
  );
  const StatusIcon: LucideIcon = useMemo(
    (): LucideIcon => verificationStatusIcons[status],
    [status],
  );
  const statusLabel: string = useMemo((): string => texts.statusLabels[status], [status]);

  return (
    <li>
      <details className={statusClassName}>
        <summary className={classNames.summary}>
          <StatusIcon aria-hidden="true" className={iconClassName} />
          <span className={classNames.content}>
            <span className={classNames.heading}>
              <span className={classNames.label}>{check.label}</span>
              <span className={statusLabelClassName}>{statusLabel}</span>
            </span>
          </span>
          <ChevronDown aria-hidden="true" className={classNames.expandIcon} />
        </summary>
        <div className={classNames.descriptionPanel}>
          <div className={classNames.descriptionContent}>
            <p className={classNames.description}>{verificationCheckDescriptions[check.key]}</p>
            {check.point.error !== undefined ? (
              <p className={classNames.error}>
                <span className={classNames.errorLabel}>{texts.serverDetailLabel}</span>
                {check.point.error}
              </p>
            ) : null}
          </div>
        </div>
      </details>
    </li>
  );
};
