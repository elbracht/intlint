import parseMessage from './parseMessage.ts';

describe('parseMessage', () => {
  describe('literals', () => {
    it('should parse plain text', () => {
      expect(parseMessage('Hello world')).toEqual({
        nodes: [{ type: 'literal', value: 'Hello world' }],
      });
    });

    it('should parse an empty message', () => {
      expect(parseMessage('')).toEqual({ nodes: [] });
    });

    it('should keep apostrophes that do not quote', () => {
      expect(parseMessage("Don't worry")).toEqual({
        nodes: [{ type: 'literal', value: "Don't worry" }],
      });
    });

    it('should turn two apostrophes into one', () => {
      expect(parseMessage("It''s {name}''s")).toEqual({
        nodes: [
          { type: 'literal', value: "It's " },
          { type: 'argument', name: 'name', format: 'text' },
          { type: 'literal', value: "'s" },
        ],
      });
    });

    it('should quote syntax characters', () => {
      expect(parseMessage("Use '{name}' or '<b>' and 'it''s'")).toEqual({
        nodes: [{ type: 'literal', value: "Use {name} or <b> and 'it's'" }],
      });
    });

    it('should run an unclosed quote to the end', () => {
      expect(parseMessage("'{name} {other}")).toEqual({
        nodes: [{ type: 'literal', value: '{name} {other}' }],
      });
    });

    it('should treat # as text outside of a plural', () => {
      expect(parseMessage('Item #1')).toEqual({
        nodes: [{ type: 'literal', value: 'Item #1' }],
      });
    });

    it('should treat a closing brace at the top level as text', () => {
      expect(parseMessage('a } b')).toEqual({
        nodes: [{ type: 'literal', value: 'a } b' }],
      });
    });

    it('should treat < that does not start a tag as text', () => {
      expect(parseMessage('a < b, 1 <2')).toEqual({
        nodes: [{ type: 'literal', value: 'a < b, 1 <2' }],
      });
    });
  });

  describe('arguments', () => {
    it('should parse simple arguments with whitespace', () => {
      expect(parseMessage('{ name }')).toEqual({
        nodes: [{ type: 'argument', name: 'name', format: 'text' }],
      });
    });

    it('should parse number, date and time with and without style', () => {
      expect(
        parseMessage(
          '{a, number} {b, number, percent} {c, date, short} {d, time} {e, number, ::currency/EUR}',
        ).nodes?.filter(({ type }) => type === 'argument'),
      ).toEqual([
        { type: 'argument', name: 'a', format: 'number' },
        { type: 'argument', name: 'b', format: 'number', style: 'percent' },
        { type: 'argument', name: 'c', format: 'date', style: 'short' },
        { type: 'argument', name: 'd', format: 'time' },
        {
          type: 'argument',
          name: 'e',
          format: 'number',
          style: '::currency/EUR',
        },
      ]);
    });

    it('should allow names with digits, underscores and other scripts', () => {
      expect(parseMessage('{0} {first_name} {größe}').error).toBeUndefined();
    });

    it('should end names at Unicode whitespace and syntax characters', () => {
      expect(parseMessage('{name\u00A0}').error).toBe(
        'invalid placeholder name in {name at column 1',
      );
      expect(parseMessage('{a«b}').error).toBe(
        'invalid placeholder name in {a at column 1',
      );
    });

    it('should count columns in characters, not UTF-16 units', () => {
      expect(parseMessage('😀 {a').error).toBe(
        'unclosed placeholder {a} at column 3',
      );
    });

    it.each([
      ['Hello {name', 'unclosed placeholder {name} at column 7'],
      ['Hello {', 'unclosed placeholder at column 7'],
      ['{}', 'empty placeholder at column 1'],
      ['{ }', 'empty placeholder at column 1'],
      ['{-name}', 'invalid placeholder name at column 2'],
      ['{first name}', 'invalid placeholder name in {first at column 1'],
      ['{name,}', 'missing type in {name} at column 7'],
      ['{name, money}', 'unknown type "money" in {name} at column 8'],
      ['{name, number,}', 'missing style in {name} at column 15'],
      ['{name, number x}', 'expected "}" in {name} at column 15'],
      ['{name, number', 'unclosed placeholder {name} at column 1'],
      ["{name, date, 'yyyy}", 'unclosed quote in style at column 14'],
    ])('should report %j', (message, error) => {
      expect(parseMessage(message)).toEqual({ error });
    });
  });

  describe('select and plural', () => {
    it('should parse a select with its cases', () => {
      expect(
        parseMessage('{gender, select, female {She} other {They}}'),
      ).toEqual({
        nodes: [
          {
            type: 'select',
            name: 'gender',
            options: [
              {
                selector: 'female',
                nodes: [{ type: 'literal', value: 'She' }],
              },
              {
                selector: 'other',
                nodes: [{ type: 'literal', value: 'They' }],
              },
            ],
          },
        ],
      });
    });

    it('should parse a plural with offset, exact cases and #', () => {
      expect(
        parseMessage(
          '{n, plural, offset:1 =0 {none} one {# item} other {# items}}',
        ),
      ).toEqual({
        nodes: [
          {
            type: 'plural',
            name: 'n',
            ordinal: false,
            offset: 1,
            options: [
              { selector: '=0', nodes: [{ type: 'literal', value: 'none' }] },
              {
                selector: 'one',
                nodes: [{ type: 'pound' }, { type: 'literal', value: ' item' }],
              },
              {
                selector: 'other',
                nodes: [
                  { type: 'pound' },
                  { type: 'literal', value: ' items' },
                ],
              },
            ],
          },
        ],
      });
    });

    it('should parse selectordinal as ordinal plural', () => {
      expect(
        parseMessage(
          '{n, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}',
        ).nodes?.[0],
      ).toMatchObject({ type: 'plural', ordinal: true });
    });

    it('should quote # inside a plural', () => {
      expect(
        parseMessage("{n, plural, other {'#' {n}}}").nodes?.[0],
      ).toMatchObject({
        options: [
          {
            nodes: [
              { type: 'literal', value: '# ' },
              { type: 'argument', name: 'n' },
            ],
          },
        ],
      });
    });

    it('should treat # as text in a select inside a plural', () => {
      expect(
        parseMessage('{n, plural, other {{g, select, other {#}}}}').nodes?.[0],
      ).toMatchObject({
        options: [
          {
            nodes: [
              {
                type: 'select',
                options: [{ nodes: [{ type: 'literal', value: '#' }] }],
              },
            ],
          },
        ],
      });
    });

    it('should parse nested arguments and tags in cases', () => {
      expect(
        parseMessage(
          '{unit, select, hours {{value, plural, one {<b>#</b> hour} other {# hours}}} other {soon}}',
        ).error,
      ).toBeUndefined();
    });

    it.each([
      ['{n, plural}', 'missing cases in {n} at column 1'],
      ['{n, plural,}', 'missing cases in {n} at column 1'],
      ['{n, plural, one {# item}}', 'missing "other" case in {n} at column 1'],
      ['{g, select, a {A}}', 'missing "other" case in {g} at column 1'],
      [
        '{n, plural, ones {x} other {y}}',
        'unknown plural category "ones" in {n} at column 13',
      ],
      [
        '{n, plural, one {a} one {b} other {c}}',
        'duplicate case "one" in {n} at column 21',
      ],
      [
        '{n, plural, one other {c}}',
        'missing text for case "one" in {n} at column 17',
      ],
      ['{n, plural, = {a} other {b}}', 'invalid case in {n} at column 13'],
      ['{g, select, {a} other {b}}', 'invalid case in {g} at column 13'],
      ['{n, plural, offset:x other {b}}', 'invalid offset in {n} at column 13'],
      ['{n, plural, other {b}', 'unclosed placeholder {n} at column 1'],
      ['{n, plural, other {b', 'unclosed case "other" in {n} at column 19'],
    ])('should report %j', (message, error) => {
      expect(parseMessage(message)).toEqual({ error });
    });

    it('should allow a sign in exact cases and offsets', () => {
      expect(
        parseMessage('{n, plural, offset:+1 =+1 {a} =-1 {b} other {c}}').nodes,
      ).toMatchObject([
        {
          offset: 1,
          options: [
            { selector: '=+1' },
            { selector: '=-1' },
            { selector: 'other' },
          ],
        },
      ]);
    });

    it('should allow any case name in a select', () => {
      expect(
        parseMessage('{g, select, ones {x} other {y}}').error,
      ).toBeUndefined();
    });
  });

  describe('tags', () => {
    it('should parse tags with children', () => {
      expect(parseMessage('Hello <bold>{name}</bold>')).toEqual({
        nodes: [
          { type: 'literal', value: 'Hello ' },
          {
            type: 'tag',
            name: 'bold',
            children: [{ type: 'argument', name: 'name', format: 'text' }],
          },
        ],
      });
    });

    it('should parse nested tags and names with digits, dots and dashes', () => {
      expect(
        parseMessage('<a1><x-y.z>text</x-y.z></a1>').error,
      ).toBeUndefined();
    });

    it('should treat self-closing tags as text', () => {
      expect(parseMessage('Line<br/>break')).toEqual({
        nodes: [{ type: 'literal', value: 'Line<br/>break' }],
      });
    });

    it('should allow whitespace after tag names', () => {
      expect(parseMessage('<b >Hi</b>')).toEqual(parseMessage('<b>Hi</b>'));
      expect(parseMessage('<b>Hi</b\t>')).toEqual(parseMessage('<b>Hi</b>'));
    });

    it('should treat self-closing tags with whitespace as text', () => {
      expect(parseMessage('Line<br />break')).toEqual({
        nodes: [{ type: 'literal', value: 'Line<br/>break' }],
      });
    });

    it.each([
      ['<bold>Hello', 'unclosed tag <bold> at column 1'],
      ['<bold>a</i>', 'closing tag </i> does not match <bold> at column 8'],
      ['Hello</bold>', 'unexpected closing tag </bold> at column 6'],
      ['<bold x>a</bold>', 'invalid tag <bold at column 1'],
      ['<bold>a</bold', 'invalid tag </bold at column 8'],
      [
        '<b>{n, select, other {</b>}}',
        'unexpected closing tag </b> at column 23',
      ],
    ])('should report %j', (message, error) => {
      expect(parseMessage(message)).toEqual({ error });
    });
  });
});
