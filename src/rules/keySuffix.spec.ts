import type { KeySuffixOptions } from './keySuffix.ts';

import createContext from '../mocks/createContext.ts';
import { keySuffix } from './keySuffix.ts';

const options: KeySuffixOptions = {
  keys: 'app.*.**',
  suffixes: ['Button', 'Section'],
  ignore: ['**.metadata'],
  childKeys: ['**.title', '**.label'],
};

describe('keySuffix', () => {
  it('should find no problems in objects with a suffix and texts', () => {
    const context = createContext({
      app: {
        book: {
          title: 'Book',
          metadata: { title: 'Book' },
          errors: { fallback: 'Error' },
          noResults: 'No results',
          roles: { owner: 'Owner' },
          deleteSection: { title: 'Delete', saveButton: { label: 'Save' } },
        },
      },
    });

    expect(keySuffix.check(context, options)).toEqual([]);
  });

  it('should report texts with a suffix and objects without one', () => {
    const context = createContext({
      app: {
        book: {
          saveButton: 'Save',
          deleteSectio: { description: 'Text', title: 'Delete' },
        },
      },
    });

    expect(keySuffix.check(context, options)).toEqual([
      {
        locale: 'en',
        key: 'app.book.saveButton',
        message: 'Text must not end with the type suffix Button',
      },
      {
        locale: 'en',
        key: 'app.book.deleteSectio',
        message: 'Object needs a type suffix, it contains "title"',
      },
    ]);
  });

  it('should only look at direct children', () => {
    const context = createContext({
      app: { book: { group: { saveButton: { label: 'Save' } } } },
    });

    expect(keySuffix.check(context, options)).toEqual([]);
  });

  it('should require a suffix for every object without child keys', () => {
    const context = createContext({
      app: { book: { roles: { owner: 'Owner' } } },
    });

    expect(
      keySuffix.check(context, { keys: 'app.*.**', suffixes: ['Button'] }),
    ).toEqual([
      {
        locale: 'en',
        key: 'app.book.roles',
        message: 'Object needs a type suffix',
      },
    ]);
  });

  it('should only check keys matching the patterns', () => {
    const context = createContext({
      app: { book: { title: 'Book' } },
      common: { saveButton: 'Save' },
    });

    expect(keySuffix.check(context, options)).toEqual([]);
  });

  it('should validate the options', () => {
    expect(keySuffix.validate?.(options)).toBeUndefined();
    expect(keySuffix.validate?.({ keys: '**' })).toBe(
      'suffixes must be an array of suffixes',
    );
    expect(keySuffix.validate?.({ ...options, ignored: [] })).toBe(
      'unknown option "ignored"',
    );
  });
});
