import type { KeyOrderOptions } from './keyOrder.ts';

import createContext from '../mocks/createContext.ts';
import { keyOrder } from './keyOrder.ts';

const options: KeyOrderOptions = [
  { keys: '*', names: ['common', 'app'] },
  { keys: '*.**', names: ['title', 'errors'] },
  {},
  { keys: '**.*Button', type: 'object' },
  { keys: '**.*Section', type: 'object' },
  { keys: '**.errors.fallback' },
];

const sorted = {
  common: { cancel: 'Cancel' },
  app: {
    title: 'Title',
    errors: { a: 'A', z: 'Z', fallback: 'Fallback' },
    noResults: 'No results',
    roles: { owner: 'Owner' },
    saveButton: { label: 'Save' },
    deleteSection: { title: 'Delete' },
  },
};

describe('keyOrder', () => {
  it('should find no problems in sorted messages', () => {
    expect(keyOrder.check(createContext(sorted), options)).toEqual([]);
  });

  it('should report the first unsorted key per object', () => {
    const context = createContext({
      app: {
        deleteSection: { title: 'Delete' },
        saveButton: { label: 'Save' },
        errors: { fallback: 'Fallback', a: 'A' },
        title: 'Title',
      },
      common: { cancel: 'Cancel' },
    });

    expect(keyOrder.check(context, options)).toEqual([
      { locale: 'en', key: 'common', message: 'Should come before "app"' },
      {
        locale: 'en',
        key: 'app.title',
        message: 'Should come before "deleteSection"',
      },
      {
        locale: 'en',
        key: 'app.errors.a',
        message: 'Should come before "fallback"',
      },
    ]);
  });

  it('should put keys of no group into the group without conditions', () => {
    const context = createContext({
      app: { aButton: 'Text', b: 'Text', cButton: { label: 'C' } },
    });

    expect(keyOrder.check(context, options)).toEqual([]);
  });

  it('should put keys of no group last without a group for them', () => {
    const context = createContext({ b: 'B', a: 'A', first: 'First' });

    expect(keyOrder.check(context, [{ names: ['first'] }])).toEqual([
      { locale: 'en', key: 'first', message: 'Should come before "b"' },
    ]);
  });

  it('should put numeric keys first in ascending order', () => {
    const messages = JSON.parse(
      '{"title": "Errors", "10": "Ten", "a": "A", "2": "Two", "02": "Zero two"}',
    );
    const context = createContext(messages);
    const groups: KeyOrderOptions = [{ names: ['title'] }];

    expect(Object.keys(messages)).toEqual(['2', '10', 'title', 'a', '02']);
    expect(keyOrder.check(context, groups)).toEqual([
      { locale: 'en', key: '02', message: 'Should come before "a"' },
    ]);

    keyOrder.fix?.(context, groups);

    expect(Object.keys(context.source.messages)).toEqual([
      '2',
      '10',
      'title',
      '02',
      'a',
    ]);
    expect(keyOrder.check(context, groups)).toEqual([]);
  });

  it('should sort digits in names as numbers', () => {
    expect(
      keyOrder.check(createContext({ step1: '', step2: '', step10: '' }), []),
    ).toEqual([]);
    expect(
      keyOrder.check(createContext({ step1: '', step10: '', step2: '' }), []),
    ).toEqual([
      { locale: 'en', key: 'step2', message: 'Should come before "step10"' },
    ]);
  });

  it('should sort names that are equal as numbers alphabetically', () => {
    const context = createContext({ item2: '', item10: '', item02: '' });

    keyOrder.fix?.(context, []);

    expect(Object.keys(context.source.messages)).toEqual([
      'item02',
      'item2',
      'item10',
    ]);
    expect(keyOrder.check(context, [])).toEqual([]);
  });

  it('should write the sorted source in its own format on fix', () => {
    const context = createContext({ b: 'B', a: 'A' });
    context.source.content = '{\n\t"b": "B",\n\t"a": "A"\n}';

    keyOrder.fix?.(context, []);

    expect(context.source.content).toBe('{\n\t"a": "A",\n\t"b": "B"\n}');
  });

  it('should keep the content of a sorted source on fix', () => {
    const context = createContext({ a: 'A', b: 'B' });
    context.source.content = '{ "a": "A", "b": "B" }';

    keyOrder.fix?.(context, []);

    expect(context.source.content).toBe('{ "a": "A", "b": "B" }');
  });

  it('should throw for more than one group without conditions', () => {
    expect(() => keyOrder.check(createContext({}), [{}, {}])).toThrow(
      'only one group may be without conditions',
    );
  });

  it('should sort the source locale on fix', () => {
    const context = createContext({
      app: {
        deleteSection: { title: 'Delete' },
        saveButton: { label: 'Save' },
        roles: { owner: 'Owner' },
        noResults: 'No results',
        errors: { fallback: 'Fallback', z: 'Z', a: 'A' },
        title: 'Title',
      },
      common: { cancel: 'Cancel' },
    });

    keyOrder.fix?.(context, options);

    expect(JSON.stringify(context.source.messages)).toBe(
      JSON.stringify(sorted),
    );
  });

  it('should validate the options', () => {
    expect(keyOrder.validate?.(options)).toBeUndefined();
    expect(keyOrder.validate?.({})).toBe('options must be an array of groups');
    expect(keyOrder.validate?.([{ key: '*' }])).toBe(
      'group 0 has an unknown condition "key"',
    );
    expect(keyOrder.validate?.([{ suffix: 'Button' }])).toBe(
      'group 0 has an unknown condition "suffix"',
    );
    expect(keyOrder.validate?.([{}, { type: 'txt' }])).toBe(
      'group 1: type must be "text" or "object"',
    );
  });
});
