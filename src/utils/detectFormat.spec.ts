import detectFormat from './detectFormat.ts';

describe('detectFormat', () => {
  it.each([
    ['{\n  "a": "b"\n}\n', { indent: '  ', newline: '\n', finalNewline: true }],
    [
      '{\n    "a": "b"\n}',
      { indent: '    ', newline: '\n', finalNewline: false },
    ],
    [
      '{\r\n\t"a": "b"\r\n}\r\n',
      { indent: '\t', newline: '\r\n', finalNewline: true },
    ],
    ['{"a":"b"}', { indent: '', newline: '\n', finalNewline: false }],
    ['{}\n', { indent: '', newline: '\n', finalNewline: true }],
  ])('should detect the format of %j', (content, format) => {
    expect(detectFormat(content)).toEqual(format);
  });

  it('should use the first indented line', () => {
    expect(detectFormat('{\n  "a": {\n    "b": "c"\n  }\n}').indent).toBe('  ');
  });
});
