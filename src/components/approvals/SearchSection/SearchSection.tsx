'use client';

import { Check, Clock, Send } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SearchBar } from './SearchBar/SearchBar';
import { SearchResults } from './SearchResults/SearchResults';
import { searchSectionClassNames as classNames } from './search-section.styles';
import type { SearchRequestButtonIcon } from './search-section.types';
import { searchSectionTexts as texts } from './texts';
import { useSearchSection } from './use-search-section/use-search-section';

export const SearchSection = (): ReactNode => {
  const {
    lookupCode,
    lookupCodeError,
    profileCard,
    lookupError,
    isSearchPending,
    isSelfLookup,
    hasLookupInput,
    requestFeedback,
    requestButtonLabel,
    requestButtonIcon,
    isRequestActionDisabled,
    isRequestActionVisible,
    handleLookupCodeChange,
    handleRequestAccess,
  } = useSearchSection();

  const requestActionIcon: ReactNode = useMemo((): ReactNode => {
    const icon: Record<SearchRequestButtonIcon, ReactNode> = {
      spinner: <Spinner aria-hidden="true" />,
      check: <Check aria-hidden="true" />,
      clock: <Clock aria-hidden="true" />,
      send: <Send aria-hidden="true" />,
    };
    return icon[requestButtonIcon];
  }, [requestButtonIcon]);

  const requestAction: ReactNode = useMemo(
    (): ReactNode =>
      isRequestActionVisible ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-disabled={isRequestActionDisabled}
                aria-label={requestButtonLabel}
                className={classNames.requestButton}
                onClick={(): void => {
                  void handleRequestAccess();
                }}
                size="icon-lg"
                type="button"
                variant="default"
              />
            }
          >
            {requestActionIcon}
          </TooltipTrigger>
          <TooltipContent>{requestButtonLabel}</TooltipContent>
        </Tooltip>
      ) : null,
    [
      handleRequestAccess,
      isRequestActionDisabled,
      isRequestActionVisible,
      requestActionIcon,
      requestButtonLabel,
    ],
  );

  return (
    <section aria-label={texts.sectionLabel} className={classNames.root}>
      <SearchBar
        errorMessage={lookupCodeError}
        lookupCode={lookupCode}
        onLookupCodeChange={handleLookupCodeChange}
      />
      <SearchResults
        error={lookupError}
        hasLookupInput={hasLookupInput}
        isSearching={isSearchPending}
        isSelf={isSelfLookup}
        profile={profileCard}
        requestAction={requestAction}
        requestFeedback={requestFeedback}
      />
    </section>
  );
};
