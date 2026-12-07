/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react';
import { ViewGardenButton } from '@/components/approvals/SharingListsTab/ViewGardenButton/ViewGardenButton';

// The link gets role="button" from Base UI (issue 5 of the tests for modules 16 to 30), so it is found as an <a>.
const link = () => document.querySelector('a') as HTMLAnchorElement;

describe('ViewGardenButton', () => {
  it('links to the shared garden of the grant', () => {
    render(<ViewGardenButton grantId="grant-1" />);

    expect(link().getAttribute('href')).toBe('/view/grant-1');
  });

  it('encodes the grant id', () => {
    render(<ViewGardenButton grantId="a/b c" />);

    expect(link().getAttribute('href')).toBe('/view/a%2Fb%20c');
  });

  it('is labelled', () => {
    render(<ViewGardenButton grantId="grant-1" />);

    expect(link().getAttribute('aria-label')).toBe('View garden');
  });
});
