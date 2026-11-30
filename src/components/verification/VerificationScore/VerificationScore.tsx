'use client';

import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { useMemo, type CSSProperties, type ReactNode } from 'react';
import {
  getVerificationScorePanelClassName,
  verificationScoreClassNames as classNames,
} from './verification-score.styles';
import { verificationScoreTexts as texts } from './texts';

type VerificationScoreProps = {
  isWarning: boolean;
  percentage: number;
  progressWidth: string;
};

export const VerificationScore = ({
  isWarning,
  percentage,
  progressWidth,
}: VerificationScoreProps): ReactNode => {
  const scoreClassName: string = useMemo(
    (): string => (isWarning ? classNames.scoreWarning : classNames.scoreSuccess),
    [isWarning],
  );
  const panelClassName: string = useMemo(
    (): string => getVerificationScorePanelClassName(isWarning),
    [isWarning],
  );
  const progressClassName: string = useMemo(
    (): string => (isWarning ? classNames.progressWarning : classNames.progressSuccess),
    [isWarning],
  );
  const progressStyle: CSSProperties = useMemo(
    (): CSSProperties => ({ width: progressWidth }),
    [progressWidth],
  );
  return (
    <section aria-label={texts.scoreLabel} className={panelClassName}>
      <div className={classNames.heading}>
        <p className={classNames.label}>{texts.scoreLabel}</p>
        <p className={scoreClassName}>{percentage}%</p>
      </div>
      <div
        aria-label={texts.scoreLabel}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={percentage}
        className={classNames.progressTrack}
        role="progressbar"
      >
        <span className={progressClassName} style={progressStyle} />
      </div>
      {isWarning ? (
        <div className={classNames.warningPanel} role="alert">
          <AlertTriangle aria-hidden="true" className={classNames.noticeIcon} />
          <div>
            <h2 className={classNames.noticeTitle}>{texts.warningTitle}</h2>
            <p className={classNames.noticeDescription}>{texts.warningDescription}</p>
          </div>
        </div>
      ) : (
        <div aria-live="polite" className={classNames.successPanel} role="status">
          <ShieldCheck aria-hidden="true" className={classNames.noticeIcon} />
          <p>{texts.successMessage}</p>
        </div>
      )}
    </section>
  );
};
