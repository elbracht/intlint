import isObject from './isObject.ts';

describe('isObject', () => {
  it('should accept plain objects', () => {
    expect(isObject({})).toBe(true);
    expect(isObject({ a: 1 })).toBe(true);
  });

  it.each([null, [], 'text', 1, true, undefined])(
    'should reject %j',
    (value) => {
      expect(isObject(value)).toBe(false);
    },
  );
});
