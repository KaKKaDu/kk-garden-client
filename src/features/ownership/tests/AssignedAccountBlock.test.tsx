import { describe, expect, it, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';

jest.unstable_mockModule('@/components/navigation/GoHomeButton/GoHomeButton', () => ({
  GoHomeButton: () => <span>home button</span>,
}));

const { AssignedAccountBlock } =
  await import('@/components/ownership/AssignedAccountBlock/AssignedAccountBlock');

describe('AssignedAccountBlock', () => {
  it('says the account already has a garden', () => {
    const html = renderToStaticMarkup(<AssignedAccountBlock />);

    expect(html).toContain('<h1 class="');
    expect(html).toContain('A garden is already assigned to this account.');
    expect(html).toContain('This account already has a garden. Continue to the home page.');
  });

  it('offers the way home', () => {
    expect(renderToStaticMarkup(<AssignedAccountBlock />)).toContain('<span>home button</span>');
  });
});
