import matchGlob from './matchGlob.ts';

describe('matchGlob', () => {
  it('should return the texts matched by * in order', () => {
    expect(matchGlob('app.*', 'app.book', '.')).toEqual(['book']);
    expect(matchGlob('*.*', 'app.book', '.')).toEqual(['app', 'book']);
    expect(matchGlob('app.book', 'app.book', '.')).toEqual([]);
  });

  it('should match * inside a segment', () => {
    expect(
      matchGlob('src/emails/*Email.tsx', 'src/emails/SignInEmail.tsx', '/'),
    ).toEqual(['SignIn']);
    expect(
      matchGlob('src/emails/*Email.tsx', 'src/emails/styles.ts', '/'),
    ).toBeNull();
  });

  it('should treat other characters literally', () => {
    expect(matchGlob('a.(b)', 'a.(b)', '.')).toEqual([]);
    expect(matchGlob('*.ts', 'fileXts', '/')).toBeNull();
  });

  it('should not return captures for **', () => {
    expect(matchGlob('src/**/*', 'src/a/b', '/')).toEqual(['b']);
  });

  it('should return null without a match', () => {
    expect(matchGlob('app.*', 'app', '.')).toBeNull();
    expect(matchGlob('app.*.**', 'app.book', '.')).toBeNull();
  });
});
