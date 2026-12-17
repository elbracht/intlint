import getKeyName from './getKeyName.ts';

describe('getKeyName', () => {
  it('should return the last segment of a dot path', () => {
    expect(getKeyName('app.book.title')).toBe('title');
  });

  it('should return a key without dots unchanged', () => {
    expect(getKeyName('common')).toBe('common');
  });
});
