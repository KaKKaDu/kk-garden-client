import { describe, expect, it } from '@jest/globals';
import {
  sharingListKinds,
  sharingListsScopes,
} from '@/components/approvals/SharingListsTab/sharing-lists-tab.constants';

describe('sharing list constants', () => {
  it('lists the two tab scopes', () => {
    expect(sharingListsScopes).toEqual(['accessible-gardens', 'my-viewers']);
  });

  it('lists the two kinds of list', () => {
    expect(sharingListKinds).toEqual(['requests', 'grants']);
  });
});
