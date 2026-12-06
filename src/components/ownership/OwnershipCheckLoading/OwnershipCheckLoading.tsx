import type { ReactNode } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { ownershipCheckLoadingClassNames as classNames } from './ownership-check-loading.styles';
import { ownershipCheckLoadingTexts as texts } from './texts';

export const OwnershipCheckLoading = (): ReactNode => (
  <p aria-live="polite" className={classNames.status} role="status">
    <Spinner aria-hidden="true" />
    {texts.loading}
  </p>
);
