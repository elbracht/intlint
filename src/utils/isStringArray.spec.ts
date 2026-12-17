import isStringArray from './isStringArray.ts';

describe('isStringArray', () => {
  it('should accept arrays of strings, including empty ones', () => {
    expect(isStringArray(['a', 'b'])).toBe(true);
    expect(isStringArray([])).toBe(true);
  });

  it.each([['a', 1], 'a', {}, null])('should reject %j', (value) => {
    expect(isStringArray(value)).toBe(false);
  });
});
