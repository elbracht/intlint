import matchKey from './matchKey.ts';

describe('matchKey', () => {
  it('should match literal segments', () => {
    expect(matchKey('app.book', 'app.book')).toBe(true);
    expect(matchKey('app.book', 'app.page')).toBe(false);
  });

  it('should match exactly one segment with *', () => {
    expect(matchKey('app.*', 'app.book')).toBe(true);
    expect(matchKey('app.*', 'app')).toBe(false);
    expect(matchKey('app.*', 'app.book.title')).toBe(false);
  });

  it('should match * inside a segment', () => {
    expect(matchKey('**.*Button', 'app.book.saveButton')).toBe(true);
    expect(matchKey('**.*Button', 'app.book.saveSection')).toBe(false);
  });

  it('should match zero or more segments with ** at the start', () => {
    expect(matchKey('**.imageAlt', 'imageAlt')).toBe(true);
    expect(matchKey('**.imageAlt', 'app.imageAlt')).toBe(true);
    expect(matchKey('**.imageAlt', 'app.home.card.imageAlt')).toBe(true);
    expect(matchKey('**.imageAlt', 'app.imageAltText')).toBe(false);
  });

  it('should match zero or more segments with ** in the middle', () => {
    expect(matchKey('app.**.title', 'app.title')).toBe(true);
    expect(matchKey('app.**.title', 'app.home.card.title')).toBe(true);
    expect(matchKey('app.**.title', 'common.title')).toBe(false);
  });

  it('should match one or more segments with ** at the end', () => {
    expect(matchKey('app.*.**', 'app.book')).toBe(false);
    expect(matchKey('app.*.**', 'app.book.title')).toBe(true);
    expect(matchKey('app.*.**', 'app.book.card.title')).toBe(true);
    expect(matchKey('**', 'app')).toBe(true);
  });

  it('should match if one of several patterns matches', () => {
    expect(matchKey(['app.*', 'components.*'], 'components.Map')).toBe(true);
    expect(matchKey(['app.*', 'components.*'], 'emails.signIn')).toBe(false);
  });
});
