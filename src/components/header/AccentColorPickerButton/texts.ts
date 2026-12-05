import type { StaticTexts } from '@/types/static-texts.types';

export const accentColorPickerButtonTexts = {
  openPicker: 'Choose profile accent colour',
  profileRequired: 'Set up your profile to choose an accent colour',
  dialogLabel: 'Profile accent colour settings',
  title: 'Profile accent colour',
  description: 'Choose a colour to personalize your garden and profile.',
  pickerLabel: 'Choose an accent colour',
  selectedColor: 'Selected accent colour',
  reset: 'Use default',
  resetting: 'Resetting...',
  cancel: 'Cancel',
  save: 'Save',
  saving: 'Saving...',
} as const satisfies StaticTexts;
