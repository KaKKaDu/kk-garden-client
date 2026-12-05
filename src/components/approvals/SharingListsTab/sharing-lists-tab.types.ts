import type { sharingListKinds, sharingListsScopes } from './sharing-lists-tab.constants';

export type SharingListsScope = (typeof sharingListsScopes)[number];

export type SharingListKind = (typeof sharingListKinds)[number];
