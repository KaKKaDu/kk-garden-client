import type { GardenGiftHistoryItem } from '@kk-garden/shared/schemas';
import { CalendarCheck, CalendarPlus, Gift } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { PixelRibbon } from '@/components/pixel-ribbon/PixelRibbon/PixelRibbon';
import { giftHistoryItemClassNames as classNames } from './gift-history-item.styles';
import { giftHistoryItemTexts as texts } from './texts';

const dateFormatter: Intl.DateTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const getPaymentStatusText = (state: GardenGiftHistoryItem['state']): string => {
  switch (state) {
    case 'pending':
      return texts.paymentPending;
    case 'paid':
      return texts.paymentPaid;
    case 'failed':
      return texts.paymentFailed;
    case 'refunded':
      return texts.paymentRefunded;
    case 'garden_deleted':
      return texts.gardenDeleted;
  }
};

const getPaymentStatusClassName = (state: GardenGiftHistoryItem['state']): string => {
  switch (state) {
    case 'paid':
      return classNames.paidBadge;
    case 'pending':
      return classNames.pendingBadge;
    case 'failed':
    case 'refunded':
    case 'garden_deleted':
      return classNames.inactiveBadge;
  }
};

const getInvitationStatusText = (
  status: GardenGiftHistoryItem['invitationEmailStatus'],
): string => {
  switch (status) {
    case 'not_sent':
      return texts.invitationNotSent;
    case 'sent':
      return texts.invitationSent;
    case 'failed':
      return texts.invitationFailed;
    case 'not_required':
      return texts.invitationNotRequired;
  }
};

export type GiftHistoryItemProps = {
  gift: GardenGiftHistoryItem;
};

export const GiftHistoryItem = ({ gift }: GiftHistoryItemProps): ReactNode => {
  const paymentStatusText: string = useMemo(
    (): string => getPaymentStatusText(gift.state),
    [gift.state],
  );
  const paymentStatusClassName: string = useMemo(
    (): string => getPaymentStatusClassName(gift.state),
    [gift.state],
  );
  const invitationStatusText: string = useMemo(
    (): string => getInvitationStatusText(gift.invitationEmailStatus),
    [gift.invitationEmailStatus],
  );
  const createdAtText: string = useMemo(
    (): string => dateFormatter.format(new Date(gift.createdAt)),
    [gift.createdAt],
  );
  const createdAtDateTime: string = useMemo(
    (): string => new Date(gift.createdAt).toISOString(),
    [gift.createdAt],
  );
  const paidAtText: string | null = useMemo(
    (): string | null =>
      gift.paidAt === null ? null : dateFormatter.format(new Date(gift.paidAt)),
    [gift.paidAt],
  );
  const paidAtDateTime: string | null = useMemo(
    (): string | null => (gift.paidAt === null ? null : new Date(gift.paidAt).toISOString()),
    [gift.paidAt],
  );

  return (
    <li>
      <article
        aria-label={`${texts.recipient}: ${gift.recipientEmail}`}
        className={classNames.item}
      >
        <div aria-hidden="true" className={classNames.ribbon}>
          <PixelRibbon />
        </div>
        <div className={classNames.itemHeader}>
          <div className={classNames.recipient}>
            <span className={classNames.giftIcon}>
              <Gift aria-hidden="true" />
            </span>
            <div className={classNames.recipientDetails}>
              <h2 className={classNames.recipientEmail}>{gift.recipientEmail}</h2>
            </div>
          </div>
          <div className={classNames.badges}>
            <span className={`${classNames.badge} ${paymentStatusClassName}`}>
              {paymentStatusText}
            </span>
            <span className={`${classNames.badge} ${classNames.invitationBadge}`}>
              {invitationStatusText}
            </span>
          </div>
        </div>
        <div className={classNames.details}>
          <span className={classNames.dateChip}>
            <CalendarPlus aria-hidden="true" className={classNames.dateIcon} />
            <span>{texts.created}</span>
            <time dateTime={createdAtDateTime}>{createdAtText}</time>
          </span>
          {paidAtText !== null ? (
            <span className={classNames.dateChip}>
              <CalendarCheck aria-hidden="true" className={classNames.dateIcon} />
              <span>{texts.paid}</span>
              <time dateTime={paidAtDateTime ?? undefined}>{paidAtText}</time>
            </span>
          ) : null}
        </div>
      </article>
    </li>
  );
};
