import { describe, expect, it } from '@jest/globals';
import {
  searchRequestButtonIcons,
  searchRequestFeedbackKinds,
} from '@/components/approvals/SearchSection/search-section.constants';

describe('search section constants', () => {
  it('lists the request feedback kinds', () => {
    expect(searchRequestFeedbackKinds).toEqual(['success', 'error']);
  });

  it('lists the request button icons', () => {
    expect(searchRequestButtonIcons).toEqual(['spinner', 'check', 'clock', 'send']);
  });
});
