import type { ValuePatternOptions } from './valuePattern.ts';

import createContext from '../mocks/createContext.ts';
import { valuePattern } from './valuePattern.ts';

const options: ValuePatternOptions = [
  { keys: '**.metadata.title', pattern: / - RealmForge$/ },
];

describe('valuePattern', () => {
  it('should find no problems if all matching texts match the pattern', () => {
    const context = createContext(
      { app: { metadata: { title: 'Home - RealmForge' }, title: 'Home' } },
      { app: { metadata: { title: 'Start - RealmForge' }, title: 'Start' } },
    );

    expect(valuePattern.check(context, options)).toEqual([]);
  });

  it('should report texts that do not match in all locales', () => {
    const context = createContext(
      { app: { metadata: { title: 'Home' } } },
      { app: { metadata: { title: 'Start - Realmforge' } } },
    );

    expect(valuePattern.check(context, options)).toEqual([
      {
        locale: 'en',
        key: 'app.metadata.title',
        message: 'Must match / - RealmForge$/',
      },
      {
        locale: 'de',
        key: 'app.metadata.title',
        message: 'Must match / - RealmForge$/',
      },
    ]);
  });

  it('should skip empty texts', () => {
    const context = createContext(
      { app: { metadata: { title: 'Home - RealmForge' } } },
      { app: { metadata: { title: '' } } },
    );

    expect(valuePattern.check(context, options)).toEqual([]);
  });

  it('should skip keys matching ignore', () => {
    const context = createContext({
      app: { metadata: { title: 'Home' } },
      legacy: { metadata: { title: 'Old' } },
    });

    expect(
      valuePattern.check(context, [
        {
          keys: '**.metadata.title',
          pattern: / - RealmForge$/,
          ignore: 'legacy.**',
        },
      ]),
    ).toEqual([
      {
        locale: 'en',
        key: 'app.metadata.title',
        message: 'Must match / - RealmForge$/',
      },
    ]);
  });

  it('should validate the options', () => {
    expect(valuePattern.validate?.(options)).toBeUndefined();
    expect(valuePattern.validate?.([{ keys: '*', pattern: ' - Acme' }])).toBe(
      'entry 0: pattern must be a regular expression',
    );
    expect(
      valuePattern.validate?.([{ keys: '*', pattern: /x/, flags: 'g' }]),
    ).toBe('entry 0 has an unknown option "flags"');
    expect(
      valuePattern.validate?.([{ keys: '*', pattern: /x/, ignore: [1] }]),
    ).toBe('entry 0: ignore must be a pattern or an array of patterns');
  });
});
