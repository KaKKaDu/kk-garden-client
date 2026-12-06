/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react';

let markup: string | null = null;
const usePixelIconMarkup = jest.fn<(name: string) => string | null>(() => markup);
jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/use-pixel-icon-markup', () => ({
  usePixelIconMarkup,
}));

const { ProjectStyleMenuIcon } =
  await import('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon');

describe('ProjectStyleMenuIcon', () => {
  beforeEach(() => {
    markup = null;
    usePixelIconMarkup.mockClear();
  });

  it('renders an empty hidden span while the icon loads', () => {
    const { container } = render(<ProjectStyleMenuIcon name="logo" />);
    const span = container.querySelector('span');

    expect(span?.getAttribute('aria-hidden')).toBe('true');
    expect(span?.innerHTML).toBe('');
  });

  it('puts the loaded SVG inside the span', () => {
    markup = '<svg data-icon="brush"></svg>';

    const { container } = render(<ProjectStyleMenuIcon name="brush" />);

    expect(container.querySelector('span > svg')?.getAttribute('data-icon')).toBe('brush');
    expect(usePixelIconMarkup).toHaveBeenCalledWith('brush');
  });

  it('adds the given class to the base classes', () => {
    const { container } = render(<ProjectStyleMenuIcon className="size-11" name="logo" />);
    const classes = container.querySelector('span')?.className.split(' ');

    expect(classes).toContain('size-11');
    expect(classes).toContain('pointer-events-none');
    expect(classes).not.toContain('size-8');
  });
});
