/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const renderTabs = (onValueChange = jest.fn()) =>
  render(
    <Tabs className="mt-4" defaultValue="incoming" onValueChange={onValueChange}>
      <TabsList aria-label="Requests">
        <TabsTrigger value="incoming">Incoming</TabsTrigger>
        <TabsTrigger value="outgoing">Outgoing</TabsTrigger>
      </TabsList>
      <TabsContent value="incoming">Incoming list</TabsContent>
      <TabsContent value="outgoing">Outgoing list</TabsContent>
    </Tabs>,
  );

describe('Tabs', () => {
  it('marks each part with its slot', () => {
    const { container } = renderTabs();

    for (const slot of ['tabs', 'tabs-list', 'tabs-trigger', 'tabs-content']) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }
  });

  it('selects the default tab and shows its panel', () => {
    renderTabs();

    expect(screen.getByRole('tab', { name: 'Incoming' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByRole('tabpanel').textContent).toBe('Incoming list');
  });

  it('switches the panel when another tab is clicked', () => {
    const onValueChange = jest.fn();
    renderTabs(onValueChange);

    fireEvent.click(screen.getByRole('tab', { name: 'Outgoing' }));

    expect(screen.getByRole('tabpanel').textContent).toBe('Outgoing list');
    expect(onValueChange.mock.calls[0][0]).toBe('outgoing');
  });

  it('adds a given class to the base classes', () => {
    const { container } = renderTabs();
    const root = container.querySelector('[data-slot="tabs"]');

    expect(root?.className).toContain('mt-4');
    expect(root?.className).toContain('flex-col');
  });
});
