/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: ({ className, name }: { className: string; name: string }) => (
    <i className={className} data-name={name} />
  ),
}));

const { BrandMark } = await import('@/components/brand-mark/BrandMark/BrandMark');

describe('BrandMark', () => {
  it('shows the logo icon', () => {
    const { container } = render(<BrandMark size="medium" />);

    expect(container.querySelector('i')?.getAttribute('data-name')).toBe('logo');
  });

  it('uses a larger frame and icon for the large size', () => {
    const { container } = render(<BrandMark size="large" />);

    expect(container.querySelector('span')?.className).toContain('size-16');
    expect(container.querySelector('i')?.className).toBe('size-11');
  });

  it('uses the medium frame and icon by default', () => {
    const { container } = render(<BrandMark size="medium" />);

    expect(container.querySelector('span')?.className).toContain('size-14');
    expect(container.querySelector('i')?.className).toBe('size-9');
  });

  it('adds hover effects only when interactive', () => {
    const plain = render(<BrandMark size="medium" />).container.querySelector('span');
    const interactive = render(<BrandMark interactive size="medium" />).container.querySelector(
      'span',
    );

    expect(plain?.className).not.toContain('cursor-pointer');
    expect(interactive?.className).toContain('cursor-pointer');
  });
});
