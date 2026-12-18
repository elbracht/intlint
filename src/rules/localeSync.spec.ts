import createContext from '../mocks/createContext.ts';
import { localeSync } from './localeSync.ts';

const source = {
  common: { cancel: 'Cancel', save: 'Save' },
  app: { title: 'Title', roles: { owner: 'Owner' } },
};

describe('localeSync', () => {
  it('should find no problems if all locales match the source', () => {
    const context = createContext(source, {
      common: { cancel: 'Abbrechen', save: '' },
      app: { title: 'Titel', roles: { owner: 'Besitzer' } },
    });

    expect(localeSync.check(context, true)).toEqual([]);
  });

  it('should report missing, unknown, reshaped and reordered keys', () => {
    const context = createContext(source, {
      common: { save: 'Speichern', cancel: 'Abbrechen' },
      app: { title: { a: 'Titel' }, roles: 'Rollen', extra: 'Extra' },
    });

    expect(localeSync.check(context, true)).toEqual([
      {
        locale: 'de',
        key: 'common.cancel',
        message: 'Should come before "save" like in en',
      },
      { locale: 'de', key: 'app.extra', message: 'Unknown key, not in en' },
      { locale: 'de', key: 'app.title', message: 'Must be a text like in en' },
      {
        locale: 'de',
        key: 'app.roles',
        message: 'Must be an object like in en',
      },
    ]);
  });

  it('should report missing keys', () => {
    const context = createContext(source, {
      common: { cancel: 'Abbrechen' },
      app: { title: 'Titel' },
    });

    expect(localeSync.check(context, true)).toEqual([
      { locale: 'de', key: 'common.save', message: 'Missing key' },
      { locale: 'de', key: 'app.roles', message: 'Missing key' },
    ]);
  });

  it('should handle keys named like Object.prototype properties', () => {
    const context = createContext(
      { constructor: 'Constructor', toString: 'To string' },
      { valueOf: 'Wert von' },
    );

    expect(localeSync.check(context, true)).toEqual([
      { locale: 'de', key: 'valueOf', message: 'Unknown key, not in en' },
      { locale: 'de', key: 'constructor', message: 'Missing key' },
      { locale: 'de', key: 'toString', message: 'Missing key' },
    ]);

    localeSync.fix?.(context, true);

    expect(JSON.stringify(context.targets[0].messages)).toBe(
      JSON.stringify({ constructor: '', toString: '' }),
    );
  });

  describe('format', () => {
    const withContent = (content: string, messages = { a: 'A', b: 'B' }) => {
      const context = createContext(messages, messages);
      context.source.content = content;
      return context;
    };

    it('should accept other locales formatted like the source', () => {
      const context = withContent('{\r\n\t"a": "A",\r\n\t"b": "B"\r\n}');
      context.targets[0].content = '{\r\n\t"a": "A",\r\n\t"b": "B"\r\n}';

      expect(localeSync.check(context, true)).toEqual([]);
    });

    it.each([
      ['indentation', '{\n    "a": "A",\n    "b": "B"\n}\n', 2],
      ['final newline', '{\n  "a": "A",\n  "b": "B"\n}', 4],
      ['line endings', '{\r\n  "a": "A",\r\n  "b": "B"\r\n}\r\n', 1],
    ])('should report a different %s', (_, content, line) => {
      expect(localeSync.check(withContent(content), true)).toEqual([
        {
          locale: 'de',
          key: '',
          message: `Not formatted like en, first difference in line ${line}`,
        },
      ]);
    });

    it('should not report missing keys as a format problem', () => {
      const context = createContext({ a: 'A', b: 'B' }, { a: 'A' });

      expect(localeSync.check(context, true)).toEqual([
        { locale: 'de', key: 'b', message: 'Missing key' },
      ]);
    });

    it('should write other locales in the format of the source on fix', () => {
      const context = withContent('{\n\t"a": "A",\n\t"b": "B"\n}');

      localeSync.fix?.(context, true);

      expect(context.targets[0].content).toBe('{\n\t"a": "A",\n\t"b": "B"\n}');
      expect(localeSync.check(context, true)).toEqual([]);
    });
  });

  it('should leave nothing to report or fix after a fix', () => {
    const context = createContext(source, {
      app: { extra: 'Extra', roles: 'Rollen' },
      common: { save: 'Speichern' },
    });

    localeSync.fix?.(context, true);
    const fixed = JSON.stringify(context.targets[0].messages);
    localeSync.fix?.(context, true);

    expect(localeSync.check(context, true)).toEqual([]);
    expect(JSON.stringify(context.targets[0].messages)).toBe(fixed);
  });

  it('should rebuild the other locales from the source on fix', () => {
    const context = createContext(source, {
      app: { extra: 'Extra', roles: 'Rollen', title: 'Titel' },
      common: { save: 'Speichern' },
    });

    localeSync.fix?.(context, true);

    expect(JSON.stringify(context.targets[0].messages)).toBe(
      JSON.stringify({
        common: { cancel: '', save: 'Speichern' },
        app: { title: 'Titel', roles: { owner: '' } },
      }),
    );
  });
});
