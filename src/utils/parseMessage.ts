/** A part of a parsed ICU message. */
export type MessageNode =
  | { type: 'literal'; value: string }
  /** `#` inside a plural, stands for the number. */
  | { type: 'pound' }
  | {
      type: 'argument';
      name: string;
      format: 'text' | 'number' | 'date' | 'time';
      /** Style after the second comma, e.g. `percent` or `::currency/EUR`. */
      style?: string;
    }
  | { type: 'select'; name: string; options: MessageOption[] }
  | {
      type: 'plural';
      name: string;
      ordinal: boolean;
      offset: number;
      options: MessageOption[];
    }
  | { type: 'tag'; name: string; children: MessageNode[] };

/** A case of a select or plural, e.g. `one {# item}`. */
export type MessageOption = { selector: string; nodes: MessageNode[] };

type ParseResult =
  | { nodes: MessageNode[]; error?: undefined }
  | { nodes?: undefined; error: string };

type State = { message: string; index: number };

const ARGUMENT_TYPES = [
  'number',
  'date',
  'time',
  'plural',
  'selectordinal',
  'select',
];

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'];

/** Pattern_White_Space of Unicode. */
const WHITESPACE = /[\t\n\v\f\r \u0085\u200E\u200F\u2028\u2029]/;

/** Characters that end names and selectors, like in formatjs. */
const IDENTIFIER_END = /[\p{White_Space}\p{Pattern_Syntax}]/u;

/** A decimal integer with optional sign, used by `offset:` and `=<number>`. */
const INTEGER = /^[+-]?\d+/;

/** Characters of XML names, allowed in tag names. */
const TAG_NAME =
  /[-.\w\u00B7\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u037D\u037F-\u1FFF\u203F\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]|\u200C|\u200D/;

const LETTER = /[a-zA-Z]/;

class ParseError extends Error {
  /** UTF-16 index in the message where the error starts. */
  index: number;

  constructor(message: string, index: number) {
    super(message);
    this.index = index;
  }
}

/**
 * Parses a text as ICU message with rich text tags. Follows the syntax of
 * the formatjs parser that next-intl uses, plural cases must be CLDR
 * categories or `=<number>`. Returns a readable error instead of throwing.
 *
 * @example
 * parseMessage('Hello <bold>{name}</bold>'); // { nodes: [literal, tag] }
 * parseMessage('Hello {name'); // { error: 'unclosed placeholder {name} at column 7' }
 */
export default function parseMessage(message: string): ParseResult {
  try {
    return { nodes: parseNodes({ message, index: 0 }, 0, false) };
  } catch (error) {
    if (!(error instanceof ParseError)) throw error;
    // Columns count characters, so an emoji is one column like in formatjs.
    const column = [...message.slice(0, error.index)].length + 1;
    return { error: `${error.message} at column ${column}` };
  }
}

/**
 * Parses nodes until the end of the message, a `}` that closes the parent
 * argument, or a closing tag if `isInTag` is set.
 */
function parseNodes(
  state: State,
  depth: number,
  isInPlural: boolean,
  isInTag = false,
): MessageNode[] {
  const nodes: MessageNode[] = [];
  const { message } = state;

  while (state.index < message.length) {
    const char = message[state.index];
    const next = message[state.index + 1] ?? '';

    if (char === '}' && depth > 0) break;

    if (char === '{') {
      nodes.push(parseArgument(state, depth));
      continue;
    }

    if (char === '#' && isInPlural) {
      state.index++;
      nodes.push({ type: 'pound' });
      continue;
    }

    if (char === '<' && next === '/') {
      if (isInTag) break;
      const name = readWhile(state.message, state.index + 2, TAG_NAME);
      throw new ParseError(`unexpected closing tag </${name}>`, state.index);
    }

    if (char === '<' && LETTER.test(next)) {
      addNode(nodes, parseTag(state, depth, isInPlural));
      continue;
    }

    addNode(nodes, {
      type: 'literal',
      value: parseLiteral(state, depth, isInPlural),
    });
  }

  return nodes;
}

/** Adds a node, text next to text is merged into one literal. */
function addNode(nodes: MessageNode[], node: MessageNode): void {
  const previous = nodes.at(-1);

  if (previous?.type === 'literal' && node.type === 'literal') {
    previous.value += node.value;
  } else {
    nodes.push(node);
  }
}

/**
 * Reads text until the next syntax character. An apostrophe followed by
 * `{`, `}`, `<`, `>` or, in a plural, `#` quotes text up to the next
 * apostrophe, `''` is a literal apostrophe, any other apostrophe is text.
 */
function parseLiteral(
  state: State,
  depth: number,
  isInPlural: boolean,
): string {
  const { message } = state;
  let value = '';

  while (state.index < message.length) {
    const char = message[state.index] ?? '';
    const next = message[state.index + 1] ?? '';

    if (char === "'") {
      if (next === "'") {
        value += "'";
        state.index += 2;
      } else if (
        (next !== '' && '{}<>'.includes(next)) ||
        (next === '#' && isInPlural)
      ) {
        value += readQuoted(state);
      } else {
        value += "'";
        state.index++;
      }
      continue;
    }

    if (char === '{') break;
    if (char === '}' && depth > 0) break;
    if (char === '#' && isInPlural) break;
    if (char === '<' && (next === '/' || LETTER.test(next))) break;

    value += char;
    state.index++;
  }

  return value;
}

/** Reads quoted text after the opening apostrophe, unclosed quotes run to the end. */
function readQuoted(state: State): string {
  const { message } = state;
  let value = '';
  state.index++;

  while (state.index < message.length) {
    const char = message[state.index];

    if (char === "'") {
      if (message[state.index + 1] !== "'") {
        state.index++;
        break;
      }
      state.index++;
    }

    value += char;
    state.index++;
  }

  return value;
}

/**
 * Parses `<name>…</name>`. `<name/>` is text, like in formatjs. Whitespace
 * after the tag names is allowed: `<name >…</name >`, `<name />`.
 */
function parseTag(
  state: State,
  depth: number,
  isInPlural: boolean,
): MessageNode {
  const { message } = state;
  const start = state.index;
  const name = readWhile(message, start + 1, TAG_NAME);
  state.index = start + 1 + name.length;
  skipWhitespace(state);

  if (message.startsWith('/>', state.index)) {
    state.index += 2;
    return { type: 'literal', value: `<${name}/>` };
  }

  if (message[state.index] !== '>') {
    throw new ParseError(`invalid tag <${name}`, start);
  }
  state.index++;

  const children = parseNodes(state, depth + 1, isInPlural, true);

  if (!message.startsWith('</', state.index)) {
    throw new ParseError(`unclosed tag <${name}>`, start);
  }

  const closeStart = state.index;
  const closeName = readWhile(message, closeStart + 2, TAG_NAME);
  state.index = closeStart + 2 + closeName.length;

  if (closeName !== name) {
    throw new ParseError(
      `closing tag </${closeName}> does not match <${name}>`,
      closeStart,
    );
  }

  skipWhitespace(state);
  if (message[state.index] !== '>') {
    throw new ParseError(`invalid tag </${closeName}`, closeStart);
  }
  state.index++;

  return { type: 'tag', name, children };
}

/** Parses `{name}`, `{name, type, style}` and select or plural arguments. */
function parseArgument(state: State, depth: number): MessageNode {
  const { message } = state;
  const start = state.index;
  state.index++;
  skipWhitespace(state);

  if (state.index >= message.length) {
    throw new ParseError('unclosed placeholder', start);
  }

  if (message[state.index] === '}') {
    throw new ParseError('empty placeholder', start);
  }

  const name = readIdentifier(state);
  if (!name) throw new ParseError('invalid placeholder name', state.index);

  skipWhitespace(state);
  if (state.index >= message.length) {
    throw new ParseError(`unclosed placeholder {${name}}`, start);
  }

  if (message[state.index] === '}') {
    state.index++;
    return { type: 'argument', name, format: 'text' };
  }

  if (message[state.index] !== ',') {
    throw new ParseError(`invalid placeholder name in {${name}`, start);
  }
  state.index++;
  skipWhitespace(state);

  const typeStart = state.index;
  const type = readIdentifier(state);

  if (!type) {
    throw new ParseError(`missing type in {${name}}`, typeStart);
  }

  if (!ARGUMENT_TYPES.includes(type)) {
    throw new ParseError(`unknown type "${type}" in {${name}}`, typeStart);
  }

  skipWhitespace(state);

  if (type === 'number' || type === 'date' || type === 'time') {
    let style: string | undefined;

    if (message[state.index] === ',') {
      state.index++;
      skipWhitespace(state);
      const styleStart = state.index;
      style = readStyle(state);
      if (!style)
        throw new ParseError(`missing style in {${name}}`, styleStart);
    }

    expectClosingBrace(state, start, name);
    return { type: 'argument', name, format: type, ...(style && { style }) };
  }

  const isPlural = type !== 'select';

  if (message[state.index] !== ',') {
    throw new ParseError(`missing cases in {${name}}`, start);
  }
  state.index++;
  skipWhitespace(state);

  let offset = 0;

  if (isPlural && message.startsWith('offset:', state.index)) {
    const offsetStart = state.index;
    state.index += 'offset:'.length;
    skipWhitespace(state);

    const digits = INTEGER.exec(message.slice(state.index))?.[0];
    if (!digits) {
      throw new ParseError(`invalid offset in {${name}}`, offsetStart);
    }

    offset = Number(digits);
    state.index += digits.length;
  }

  const options = parseOptions(state, depth, name, isPlural);

  if (options.length === 0) {
    throw new ParseError(`missing cases in {${name}}`, start);
  }

  if (!options.some(({ selector }) => selector === 'other')) {
    throw new ParseError(`missing "other" case in {${name}}`, start);
  }

  expectClosingBrace(state, start, name);

  return type === 'select'
    ? { type: 'select', name, options }
    : {
        type: 'plural',
        name,
        ordinal: type === 'selectordinal',
        offset,
        options,
      };
}

/** Parses the cases of a select or plural up to its closing `}`. */
function parseOptions(
  state: State,
  depth: number,
  name: string,
  isPlural: boolean,
): MessageOption[] {
  const { message } = state;
  const options: MessageOption[] = [];

  while (true) {
    skipWhitespace(state);
    if (state.index >= message.length || message[state.index] === '}') break;

    const selectorStart = state.index;
    let selector: string;

    if (isPlural && message[state.index] === '=') {
      const digits = INTEGER.exec(message.slice(state.index + 1))?.[0];
      if (!digits)
        throw new ParseError(`invalid case in {${name}}`, selectorStart);
      selector = `=${digits}`;
      state.index += 1 + digits.length;
    } else {
      selector = readIdentifier(state);
      if (!selector)
        throw new ParseError(`invalid case in {${name}}`, selectorStart);
    }

    if (
      isPlural &&
      !selector.startsWith('=') &&
      !PLURAL_CATEGORIES.includes(selector)
    ) {
      throw new ParseError(
        `unknown plural category "${selector}" in {${name}}`,
        selectorStart,
      );
    }

    if (options.some((option) => option.selector === selector)) {
      throw new ParseError(
        `duplicate case "${selector}" in {${name}}`,
        selectorStart,
      );
    }

    skipWhitespace(state);
    if (message[state.index] !== '{') {
      throw new ParseError(
        `missing text for case "${selector}" in {${name}}`,
        state.index,
      );
    }

    const textStart = state.index;
    state.index++;
    const nodes = parseNodes(state, depth + 1, isPlural);

    if (message[state.index] !== '}') {
      throw new ParseError(
        `unclosed case "${selector}" in {${name}}`,
        textStart,
      );
    }
    state.index++;

    options.push({ selector, nodes });
  }

  return options;
}

/**
 * Reads the style of a number, date or time argument up to its closing `}`.
 * Nested braces and quoted text are part of the style.
 */
function readStyle(state: State): string {
  const { message } = state;
  const start = state.index;
  let depth = 0;

  while (state.index < message.length) {
    const char = message[state.index];

    if (char === "'") {
      const end = message.indexOf("'", state.index + 1);
      if (end === -1)
        throw new ParseError('unclosed quote in style', state.index);
      state.index = end + 1;
      continue;
    }

    if (char === '{') depth++;
    if (char === '}') {
      if (depth === 0) break;
      depth--;
    }

    state.index++;
  }

  return message.slice(start, state.index).trim();
}

function expectClosingBrace(state: State, start: number, name: string): void {
  if (state.index >= state.message.length) {
    throw new ParseError(`unclosed placeholder {${name}}`, start);
  }

  if (state.message[state.index] !== '}') {
    throw new ParseError(`expected "}" in {${name}}`, state.index);
  }

  state.index++;
}

/** Reads a name: everything up to whitespace or an ASCII syntax character. */
function readIdentifier(state: State): string {
  const { message } = state;
  const start = state.index;

  while (state.index < message.length) {
    const char = message[state.index] ?? '';
    if (IDENTIFIER_END.test(char)) break;
    state.index++;
  }

  return message.slice(start, state.index);
}

function readWhile(message: string, start: number, pattern: RegExp): string {
  let end = start;
  while (end < message.length && pattern.test(message[end] ?? '')) end++;
  return message.slice(start, end);
}

function skipWhitespace(state: State): void {
  while (WHITESPACE.test(state.message[state.index] ?? '')) state.index++;
}
