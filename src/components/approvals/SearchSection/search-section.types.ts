import type {
  searchRequestButtonIcons,
  searchRequestFeedbackKinds,
} from './search-section.constants';

export type SearchRequestFeedbackKind = (typeof searchRequestFeedbackKinds)[number];

export type SearchRequestButtonIcon = (typeof searchRequestButtonIcons)[number];

export type SearchRequestFeedback<Kind extends SearchRequestFeedbackKind> = {
  kind: Kind;
  lookupCode: string;
} & (Kind extends 'error' ? { message: string } : object);

export type SearchRequestFeedbackAny =
  SearchRequestFeedback<'success'> | SearchRequestFeedback<'error'>;
