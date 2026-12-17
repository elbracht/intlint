import createContext from '../mocks/createContext.ts';
import { localeUntranslated } from './localeUntranslated.ts';

const source = {
  common: { cancel: 'Cancel', save: 'Save' },
  app: { imageAlt: '' },
};

describe('localeUntranslated', () => {
  it('should find no problems if all texts are translated', () => {
    const context = createContext(source, {
      common: { cancel: 'Abbrechen', save: 'Speichern' },
      app: { imageAlt: '' },
    });

    expect(localeUntranslated.check(context, true)).toEqual([]);
  });

  it('should report empty texts that have a text in the source', () => {
    const context = createContext(source, {
      common: { cancel: '', save: ' ' },
      app: { imageAlt: '' },
    });

    expect(localeUntranslated.check(context, true)).toEqual([
      { locale: 'de', key: 'common.cancel', message: 'Empty, but not in en' },
      { locale: 'de', key: 'common.save', message: 'Empty, but not in en' },
    ]);
  });

  it('should leave missing keys to locale-sync', () => {
    const context = createContext(source, { common: {} });

    expect(localeUntranslated.check(context, true)).toEqual([]);
  });
});
