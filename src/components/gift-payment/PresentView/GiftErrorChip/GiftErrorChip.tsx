import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { giftErrorChipClassNames as classNames } from './gift-error-chip.styles';

type GiftErrorChipProps = {
  id?: string;
  message: string;
};

export const GiftErrorChip = ({ id, message }: GiftErrorChipProps): ReactNode => (
  <p className={classNames.root} id={id} role="alert">
    <AlertTriangle aria-hidden="true" className={classNames.icon} />
    <span className={classNames.message}>{message}</span>
  </p>
);
