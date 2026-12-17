import validateConfig from './validateConfig.ts';

const base = { messages: 'messages', sourceLocale: 'en' };

describe('validateConfig', () => {
  it('should accept a valid config', () => {
    expect(() =>
      validateConfig(
        {
          ...base,
          rules: {
            'icu-syntax': true,
            'locale-sync': false,
            'value-empty': { allow: ['**.imageAlt'] },
          },
        },
        'intlint.config.mts',
      ),
    ).not.toThrow();
  });

  it.each([
    [42, 'the config must be an object'],
    [{ ...base, rules: {}, rule: {} }, 'unknown option "rule"'],
    [{ sourceLocale: 'en', rules: {} }, 'messages must be a string'],
    [{ messages: 'messages', rules: {} }, 'sourceLocale must be a string'],
    [base, 'rules must be an object'],
    [
      { ...base, rules: { 'icu-sytnax': true } },
      'unknown rule "icu-sytnax", did you mean "icu-syntax"?',
    ],
    [{ ...base, rules: { foo: true } }, 'unknown rule "foo"'],
    [
      { ...base, rules: { 'icu-syntax': {} } },
      'invalid options for rule "icu-syntax": options must be true, the rule has no options',
    ],
    [
      { ...base, rules: { 'key-suffix': {} } },
      'invalid options for rule "key-suffix": keys must be a pattern or an array of patterns',
    ],
  ])('should reject %j', (config, message) => {
    expect(() => validateConfig(config, 'intlint.config.mts')).toThrow(
      `intlint.config.mts: ${message}`,
    );
  });
});
