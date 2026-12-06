import { describe, expect, it } from '@jest/globals';
import { profileEditSchema } from '@/features/profile/schemas/profile-edit.schema';

const messages = (values: unknown): string[] => {
  const result = profileEditSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('profileEditSchema', () => {
  it('accepts a name and a bio', () => {
    expect(profileEditSchema.parse({ displayName: 'Rose', bio: 'Grows tulips.' })).toEqual({
      displayName: 'Rose',
      bio: 'Grows tulips.',
    });
  });

  it('accepts an empty or blank bio, which clears it', () => {
    expect(messages({ displayName: 'Rose', bio: '' })).toEqual([]);
    expect(messages({ displayName: 'Rose', bio: '   ' })).toEqual([]);
  });

  it('trims the name but keeps the bio as typed', () => {
    expect(profileEditSchema.parse({ displayName: '  Rose  ', bio: ' Hi ' })).toEqual({
      displayName: 'Rose',
      bio: ' Hi ',
    });
  });

  it('refuses an empty name', () => {
    expect(messages({ displayName: '  ', bio: '' })).toEqual([
      'Display name must contain 1 to 40 Unicode code points',
    ]);
  });

  it('refuses a name with a line break', () => {
    expect(messages({ displayName: 'Rose\nGardener', bio: '' })).toEqual([
      'Display name must be a single line without control characters',
    ]);
  });

  it('counts emoji as one character each', () => {
    expect(messages({ displayName: '🌷'.repeat(40), bio: '' })).toEqual([]);
    expect(messages({ displayName: '🌷'.repeat(41), bio: '' })).toHaveLength(1);
  });

  it('refuses a bio longer than 280 characters after trimming', () => {
    expect(messages({ displayName: 'Rose', bio: ` ${'a'.repeat(280)} ` })).toEqual([]);
    expect(messages({ displayName: 'Rose', bio: 'a'.repeat(281) })).toEqual([
      'Bio must contain 1 to 280 Unicode code points',
    ]);
  });
});
