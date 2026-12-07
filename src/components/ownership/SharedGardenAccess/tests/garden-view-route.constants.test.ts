import { describe, expect, it } from '@jest/globals';
import { gardenViewRoutePaths } from '@/features/ownership/constants/garden-view-route.constants';

describe('gardenViewRoutePaths', () => {
  it('builds the view path of a grant', () => {
    expect(gardenViewRoutePaths.viewByGrantId('grant-1')).toBe('/view/grant-1');
  });

  it('encodes the grant id', () => {
    expect(gardenViewRoutePaths.viewByGrantId('a/b c')).toBe('/view/a%2Fb%20c');
  });
});
