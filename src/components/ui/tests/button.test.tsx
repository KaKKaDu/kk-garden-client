/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { Button, buttonVariants } from '@/components/ui/button';

describe('Button', () => {
  it('renders a native button with the default look', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('data-slot')).toBe('button');
    expect(button.className).toContain('bg-primary');
    expect(button.className).toContain('h-8');
  });

  it('uses the chosen variant and size', () => {
    render(
      <Button size="lg" variant="ghost">
        Cancel
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Cancel' });

    expect(button.className).toContain('border-transparent');
    expect(button.className).toContain('h-9');
    expect(button.className).not.toContain('bg-primary ');
  });

  it('lets a given class win over a variant class', () => {
    render(<Button className="h-12">Tall</Button>);

    const classes = screen.getByRole('button').className.split(' ');
    expect(classes).toContain('h-12');
    expect(classes).not.toContain('h-8');
  });

  it('calls onClick, but not when disabled', () => {
    const onClick = jest.fn();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole('button'));

    rerender(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('exposes the variant classes for other elements', () => {
    expect(buttonVariants({ variant: 'destructive', size: 'icon' })).toContain('text-destructive');
    expect(buttonVariants()).toBe(buttonVariants({ variant: 'default', size: 'default' }));
  });
});
