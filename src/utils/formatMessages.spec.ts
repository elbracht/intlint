import formatMessages from './formatMessages.ts';

const messages = { app: { title: 'Café', text: 'Line\nbreak' } };

describe('formatMessages', () => {
  it('should write with the given indentation and final newline', () => {
    expect(
      formatMessages(messages, {
        indent: '\t',
        newline: '\n',
        finalNewline: true,
      }),
    ).toBe(
      '{\n\t"app": {\n\t\t"title": "Café",\n\t\t"text": "Line\\nbreak"\n\t}\n}\n',
    );
  });

  it('should use the given line endings', () => {
    expect(
      formatMessages(
        { a: 'b' },
        { indent: '  ', newline: '\r\n', finalNewline: false },
      ),
    ).toBe('{\r\n  "a": "b"\r\n}');
  });

  it('should write on one line without indentation', () => {
    expect(
      formatMessages(
        { a: 'b' },
        { indent: '', newline: '\n', finalNewline: false },
      ),
    ).toBe('{"a":"b"}');
  });
});
