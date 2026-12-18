import type { KeyAllowedOptions } from './keyAllowed.ts';

import createContext from '../mocks/createContext.ts';
import { keyAllowed } from './keyAllowed.ts';

const options: KeyAllowedOptions = [{ keys: '*', names: ['common', 'app'] }];

describe('keyAllowed', () => {
  it('should find no problems if all matching keys are allowed', () => {
    const context = createContext({ common: {}, app: { misc: 'Text' } });

    expect(keyAllowed.check(context, options)).toEqual([]);
  });

  it('should report matching keys that are not allowed', () => {
    const context = createContext({ common: {}, misc: { app: 'Text' } });

    expect(keyAllowed.check(context, options)).toEqual([
      {
        locale: 'en',
        key: 'misc',
        message: 'Unknown key, allowed are common, app',
      },
    ]);
  });

  it('should check all patterns of an entry', () => {
    const context = createContext({
      app: { title: 'Title', titel: 'Title' },
      components: { titel: 'Title' },
    });

    expect(
      keyAllowed.check(context, [
        { keys: ['app.*', 'components.*'], names: ['title'] },
      ]),
    ).toEqual([
      {
        locale: 'en',
        key: 'app.titel',
        message: 'Unknown key, allowed are title',
      },
      {
        locale: 'en',
        key: 'components.titel',
        message: 'Unknown key, allowed are title',
      },
    ]);
  });

  it('should skip keys matching ignore', () => {
    const context = createContext({ common: {}, legacy: {}, misc: {} });

    expect(
      keyAllowed.check(context, [
        { keys: '*', names: ['common'], ignore: 'legacy' },
      ]),
    ).toEqual([
      {
        locale: 'en',
        key: 'misc',
        message: 'Unknown key, allowed are common',
      },
    ]);
  });

  it('should validate the options', () => {
    expect(keyAllowed.validate?.(options)).toBeUndefined();
    expect(keyAllowed.validate?.({ '*': ['common'] })).toBe(
      'options must be an array of entries',
    );
    expect(keyAllowed.validate?.([{ keys: '*', names: 'common' }])).toBe(
      'entry 0: names must be an array of names',
    );
    expect(keyAllowed.validate?.([{ keys: 1, names: [] }])).toBe(
      'entry 0: keys must be a pattern or an array of patterns',
    );
    expect(keyAllowed.validate?.([{ key: '*', names: [] }])).toBe(
      'entry 0 has an unknown option "key"',
    );
    expect(keyAllowed.validate?.([{ keys: '*', names: [], ignore: [1] }])).toBe(
      'entry 0: ignore must be a pattern or an array of patterns',
    );
  });
});
