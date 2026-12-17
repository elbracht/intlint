import createContext from '../mocks/createContext.ts';
import { keyAllowed } from './keyAllowed.ts';

describe('keyAllowed', () => {
  it('should find no problems if all matching keys are allowed', () => {
    const context = createContext({ common: {}, app: { misc: 'Text' } });

    expect(keyAllowed.check(context, { '*': ['common', 'app'] })).toEqual([]);
  });

  it('should report matching keys that are not allowed', () => {
    const context = createContext({ common: {}, misc: { app: 'Text' } });

    expect(keyAllowed.check(context, { '*': ['common', 'app'] })).toEqual([
      {
        locale: 'en',
        key: 'misc',
        message: 'Unknown key, allowed are common, app',
      },
    ]);
  });

  it('should validate the options', () => {
    expect(keyAllowed.validate?.({ '*': ['common', 'app'] })).toBeUndefined();
    expect(keyAllowed.validate?.(true)).toBe(
      'options must be an object of key patterns to names',
    );
    expect(keyAllowed.validate?.({ '*': 'common' })).toBe(
      '"*" must be an array of names',
    );
  });
});
