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
      { locale: 'de', key: 'app.extra', message: 'Not defined in en' },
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
      { locale: 'de', key: 'valueOf', message: 'Not defined in en' },
      { locale: 'de', key: 'constructor', message: 'Missing key' },
      { locale: 'de', key: 'toString', message: 'Missing key' },
    ]);

    localeSync.fix?.(context, true);

    expect(JSON.stringify(context.targets[0].messages)).toBe(
      JSON.stringify({ constructor: '', toString: '' }),
    );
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
