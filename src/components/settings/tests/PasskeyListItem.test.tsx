/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

const { PasskeyListItem } = await import('@/components/settings/PasskeyListItem/PasskeyListItem');

const passkey = {
  id: 'pk-1',
  name: 'Laptop',
  createdAt: new Date('2026-12-09T00:00:00Z'),
} as never;
const onRename = jest.fn<(id: string, name: string) => Promise<boolean>>();
const onRemove = jest.fn<(id: string) => Promise<void>>();

const renderItem = (isBusy: boolean = false) =>
  render(
    <ul>
      <PasskeyListItem
        isBusy={isBusy}
        isPending={false}
        onRemove={onRemove}
        onRename={onRename}
        passkey={passkey}
      />
    </ul>,
  );
const nameInput = () => screen.getByLabelText('Passkey name') as HTMLInputElement;
const saveButton = () => screen.getByRole('button', { name: 'Save name' }) as HTMLButtonElement;

describe('PasskeyListItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    onRename.mockResolvedValue(true);
    onRemove.mockResolvedValue(undefined);
  });

  it('shows the name with rename and remove actions', () => {
    renderItem();

    expect(screen.getByText('Laptop')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Rename Laptop' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove Laptop' })).toBeTruthy();
  });

  it('disables the actions while another request runs', () => {
    renderItem(true);

    expect(
      (screen.getByRole('button', { name: 'Rename Laptop' }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('renames with a trimmed name and returns to the view', async () => {
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Rename Laptop' }));
    expect(nameInput().value).toBe('Laptop');
    fireEvent.change(nameInput(), { target: { value: '  Phone  ' } });
    await act(async () => fireEvent.click(saveButton()));

    expect(onRename).toHaveBeenCalledWith('pk-1', 'Phone');
    expect(screen.queryByLabelText('Passkey name')).toBeNull();
  });

  it('does not save an empty or unchanged name', () => {
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Rename Laptop' }));
    expect(saveButton().disabled).toBe(true);
    fireEvent.change(nameInput(), { target: { value: '   ' } });

    expect(saveButton().disabled).toBe(true);
  });

  it('stays in rename mode when renaming fails', async () => {
    onRename.mockResolvedValue(false);
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Rename Laptop' }));
    fireEvent.change(nameInput(), { target: { value: 'Phone' } });
    await act(async () => fireEvent.click(saveButton()));

    expect(nameInput().value).toBe('Phone');
  });

  it('cancels renaming with Escape', () => {
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Rename Laptop' }));
    fireEvent.keyDown(nameInput(), { key: 'Escape' });

    expect(screen.getByText('Laptop')).toBeTruthy();
  });

  it('asks to confirm before removing', async () => {
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Laptop' }));
    expect(onRemove).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Remove' })));

    expect(onRemove).toHaveBeenCalledWith('pk-1');
  });

  it('keeps the passkey when removal is cancelled', () => {
    renderItem();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Laptop' }));
    fireEvent.click(screen.getByRole('button', { name: 'Keep passkey' }));

    expect(screen.getByRole('button', { name: 'Remove Laptop' })).toBeTruthy();
    expect(onRemove).not.toHaveBeenCalled();
  });
});
