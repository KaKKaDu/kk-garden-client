/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react';
import { GoogleIcon } from '@/components/sign-in/SocialSignInButtons/GoogleIcon/GoogleIcon';

const svgOf = () => render(<GoogleIcon />).container.querySelector('svg');

describe('GoogleIcon', () => {
  it('is hidden from screen readers and keyboard focus', () => {
    const svg = svgOf();

    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('draws on a 24 by 24 view box', () => {
    expect(svgOf()?.getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('uses the four brand colours', () => {
    const paths = [...(svgOf()?.querySelectorAll('path') ?? [])];

    expect(paths.map((path) => path.getAttribute('fill'))).toEqual([
      '#4285F4',
      '#34A853',
      '#FBBC05',
      '#EA4335',
    ]);
  });
});
