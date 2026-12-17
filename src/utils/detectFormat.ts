/** How a messages file is written, see `formatMessages`. */
export type Format = {
  /** Indentation of one level, e.g. two spaces or a tab. Empty for one line. */
  indent: string;
  /** Line ending, `\n` or `\r\n`. */
  newline: '\n' | '\r\n';
  /** Whether the file ends with a line ending. */
  finalNewline: boolean;
};

/**
 * Detects the format of a JSON text: the indentation of its first indented
 * line, its line endings and whether it ends with one. A text without
 * indented lines, like `{"a":"b"}`, is written on one line.
 *
 * @example
 * detectFormat('{\n\t"a": "b"\n}'); // { indent: '\t', newline: '\n', finalNewline: false }
 */
export default function detectFormat(content: string): Format {
  return {
    indent: /^[ \t]+(?=\S)/m.exec(content)?.[0] ?? '',
    newline: content.includes('\r\n') ? '\r\n' : '\n',
    finalNewline: /\n$/.test(content),
  };
}
