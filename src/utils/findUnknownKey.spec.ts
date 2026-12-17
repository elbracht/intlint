import findUnknownKey from './findUnknownKey.ts';

describe('findUnknownKey', () => {
  it('should return the first key that is not known', () => {
    expect(findUnknownKey({ keys: '*', key: '*', x: 1 }, ['keys'])).toBe('key');
  });

  it('should return undefined if all keys are known', () => {
    expect(findUnknownKey({ keys: '*' }, ['keys', 'names'])).toBeUndefined();
    expect(findUnknownKey({}, ['keys'])).toBeUndefined();
  });
});
