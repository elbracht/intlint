import type { Config } from '../types.ts';

import createContext from '../mocks/createContext.ts';
import runRules from './runRules.ts';

const config: Config = {
  messages: 'messages',
  sourceLocale: 'en',
  rules: { 'key-order': [], 'locale-sync': true, 'value-empty': false },
};

describe('runRules', () => {
  it('should skip rules set to false and add rule, file and fixable', () => {
    const context = createContext(
      { b: 'B', a: '' },
      { b: 'B', a: 'A', c: 'C' },
    );

    expect(runRules(context, config, false)).toEqual([
      {
        rule: 'key-order',
        locale: 'en',
        key: 'a',
        message: 'Should come before "b"',
        file: '/en.json',
        fixable: true,
      },
      {
        rule: 'locale-sync',
        locale: 'de',
        key: 'c',
        message: 'Unknown key, not in en',
        file: '/de.json',
        fixable: true,
      },
    ]);
  });

  it('should fix first and return only the remaining problems', () => {
    const context = createContext({ b: 'B', a: 'A' }, { b: 'B', c: 'C' });

    expect(runRules(context, config, true)).toEqual([]);
    expect(JSON.stringify(context.source.messages)).toBe('{"a":"A","b":"B"}');
    expect(JSON.stringify(context.targets[0].messages)).toBe(
      '{"a":"","b":"B"}',
    );
  });
});
