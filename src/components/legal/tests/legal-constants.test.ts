import { describe, expect, it } from '@jest/globals';
import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';

describe('legal constants', () => {
  it('serves the legal pages at /privacy and /terms', () => {
    expect(legalRoutePaths).toEqual({ privacy: '/privacy', terms: '/terms' });
  });

  it('has a contact email that a mail link can use', () => {
    expect(legalContact.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it('names the operator and the country', () => {
    expect(legalContact.operatorName.length).toBeGreaterThan(0);
    expect(legalContact.country).toBe('Poland');
  });

  it('has a last updated date', () => {
    expect(legalContact.lastUpdated.length).toBeGreaterThan(0);
  });
});
