/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react';
import { GitHubIcon } from '@/components/sign-in/SocialSignInButtons/GitHubIcon/GitHubIcon';

const svgOf = () => render(<GitHubIcon />).container.querySelector('svg');

describe('GitHubIcon', () => {
  it('is hidden from screen readers and keyboard focus', () => {
    const svg = svgOf();

    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('draws on a 24 by 24 view box', () => {
    expect(svgOf()?.getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('has one path in the current text colour', () => {
    const paths = [...(svgOf()?.querySelectorAll('path') ?? [])];

    expect(paths).toHaveLength(1);
    expect(paths[0].getAttribute('fill')).toBeNull();
  });
});
