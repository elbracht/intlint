import createContext from '../mocks/createContext.ts';
import { icuSyntax } from './icuSyntax.ts';

describe('icuSyntax', () => {
  it('should find no problems in valid messages', () => {
    const context = createContext(
      {
        a: 'Hello {name}, <bold>welcome</bold>!',
        b: '{count, plural, one {# item} other {# items}}',
        c: "Don't worry",
      },
      { a: '', b: '{count, plural, one {# Eintrag} other {# Einträge}}' },
    );

    expect(icuSyntax.check(context, true)).toEqual([]);
  });

  it('should report invalid messages in all locales', () => {
    const context = createContext(
      { a: 'Hello {name' },
      { a: '{count, plural, one {# Eintrag}}', b: '<bold>Hallo' },
    );

    expect(icuSyntax.check(context, true)).toEqual([
      {
        locale: 'en',
        key: 'a',
        message: 'Invalid ICU: unclosed placeholder {name} at column 7',
      },
      {
        locale: 'de',
        key: 'a',
        message: 'Invalid ICU: missing "other" case in {count} at column 1',
      },
      {
        locale: 'de',
        key: 'b',
        message: 'Invalid ICU: unclosed tag <bold> at column 1',
      },
    ]);
  });
});
