import { stripVTControlCharacters } from 'node:util';
import type { Issue } from '../types.ts';

import createContext from '../mocks/createContext.ts';
import formatReport from './formatReport.ts';

const context = createContext(
  { app: { title: 'Title', book: { title: 'Book' } } },
  { app: { title: 'Titel', book: { title: 'Buch' } } },
);

describe('formatReport', () => {
  it('should group problems by file in file order with a summary', () => {
    const issues: Issue[] = [
      {
        rule: 'locale-sync',
        locale: 'de',
        key: 'app.extra',
        message: 'Not defined in en',
        file: '/de.json',
        fixable: true,
      },
      {
        rule: 'value-empty',
        locale: 'en',
        key: 'app.book.title',
        message: 'Empty text',
        file: '/en.json',
        fixable: false,
      },
      {
        rule: 'locale-untranslated',
        locale: 'de',
        key: 'app.title',
        message: 'Empty, but not in en',
        file: '/de.json',
        fixable: false,
      },
    ];

    expect(stripVTControlCharacters(formatReport(issues, context))).toBe(
      [
        '',
        'en.json',
        '  app.book.title  error  Empty text  value-empty',
        '',
        'de.json',
        '  app.title  error  Empty, but not in en  locale-untranslated',
        '  app.extra  error  Not defined in en     locale-sync',
        '',
        '✖ 3 problems (3 errors)',
        '  1 error potentially fixable with the `--fix` option.',
        '',
        'Rule details: https://elbracht.github.io/intlint/rules/<rule>/',
        '',
      ].join('\n'),
    );
  });

  it('should show an empty key as (root) first', () => {
    const issues: Issue[] = [
      {
        rule: 'value-empty',
        locale: 'en',
        key: 'app.title',
        message: 'Empty text',
        file: '/en.json',
        fixable: false,
      },
      {
        rule: 'locale-sync',
        locale: 'en',
        key: '',
        message: 'Not formatted like en',
        file: '/en.json',
        fixable: true,
      },
    ];

    expect(stripVTControlCharacters(formatReport(issues, context))).toContain(
      [
        '  (root)     error  Not formatted like en  locale-sync',
        '  app.title  error  Empty text             value-empty',
      ].join('\n'),
    );
  });

  it('should leave out the fixable line if nothing is fixable', () => {
    const issues: Issue[] = [
      {
        rule: 'value-empty',
        locale: 'en',
        key: 'app.title',
        message: 'Empty text',
        file: '/en.json',
        fixable: false,
      },
    ];

    const report = stripVTControlCharacters(formatReport(issues, context));

    expect(report).toContain('✖ 1 problem (1 error)');
    expect(report).not.toContain('fixable');
  });
});
