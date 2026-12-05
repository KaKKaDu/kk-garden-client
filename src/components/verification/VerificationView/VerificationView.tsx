'use client';

import type { ReactNode } from 'react';
import { VerificationActions } from '../VerificationActions/VerificationActions';
import { VerificationCheckList } from '../VerificationCheckList/VerificationCheckList';
import { VerificationHeader } from '../VerificationHeader/VerificationHeader';
import { VerificationScore } from '../VerificationScore/VerificationScore';
import { verificationViewTexts as texts } from './texts';
import { useVerificationView } from './use-verification-view/use-verification-view';
import { verificationViewClassNames as classNames } from './verification-view.styles';
import type { VerificationViewModel } from './verification-view.types';

export const VerificationView = (): ReactNode => {
  const view: VerificationViewModel = useVerificationView();

  return (
    <main className={classNames.main}>
      <section aria-labelledby="verification-title" className={classNames.section}>
        <VerificationHeader isWarning={view.isWarning} />
        <section aria-label={texts.resultsLabel} className={classNames.results}>
          {view.hasResponse && !view.hasGarden ? (
            <div className={classNames.noGardenPanel} role="status">
              <p>{texts.noGarden}</p>
            </div>
          ) : null}
          {view.hasResponse && view.percentage !== null ? (
            <VerificationScore
              isWarning={view.isWarning}
              percentage={view.percentage}
              progressWidth={view.progressWidth}
            />
          ) : null}
          {view.hasResponse ? <VerificationCheckList checks={view.checks} /> : null}
          <VerificationActions
            canRunCheck={view.canRunCheck}
            error={view.error}
            isAuthPending={view.isAuthPending}
            isChecking={view.isChecking}
            isRunCheckDisabled={view.isRunCheckDisabled}
            onRunCheck={view.onRunCheck}
            runButtonText={view.runButtonText}
          />
        </section>
      </section>
    </main>
  );
};
