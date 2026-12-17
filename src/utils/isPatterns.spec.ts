import isPatterns from './isPatterns.ts';

describe('isPatterns', () => {
  it('should accept a pattern or an array of patterns', () => {
    expect(isPatterns('app.*')).toBe(true);
    expect(isPatterns(['app.*', '**.title'])).toBe(true);
  });

  it.each([1, [1], {}, null, undefined])('should reject %j', (value) => {
    expect(isPatterns(value)).toBe(false);
  });
});
