import path from 'node:path';
import { styleText } from 'node:util';
import type { Issue, RuleContext } from '../types.ts';

import walkMessages from './walkMessages.ts';

const SEVERITY = 'error';

const RULES_URL = 'https://elbracht.github.io/intlint/rules/';

/**
 * Formats the problems like ESLint's default formatter: grouped by file, one
 * aligned line per problem with key, severity, message and rule, followed by
 * a summary and a link to the rule docs. File paths are relative to `cwd`.
 */
export default function formatReport(
  issues: Issue[],
  context: RuleContext,
  cwd = context.rootDir,
): string {
  const catalogs = [context.source, ...context.targets];
  const position = getPositions(context);

  const blocks = catalogs.flatMap(({ file }) => {
    const fileIssues = issues
      .filter((issue) => issue.file === file)
      .sort((a, b) => position(a.key) - position(b.key));

    if (fileIssues.length === 0) return [];

    const keyWidth = Math.max(
      ...fileIssues.map(({ key }) => getKeyLabel(key).length),
    );
    const messageWidth = Math.max(
      ...fileIssues.map(({ message }) => message.length),
    );

    const lines = fileIssues.map(
      ({ key, message, rule }) =>
        `  ${styleText('dim', getKeyLabel(key).padEnd(keyWidth))}  ${styleText('red', SEVERITY)}  ${message.padEnd(messageWidth)}  ${styleText('dim', rule)}`,
    );

    return [
      [styleText('underline', path.relative(cwd, file)), ...lines].join('\n'),
    ];
  });

  const fixableCount = issues.filter(({ fixable }) => fixable).length;
  const summary = [
    `✖ ${pluralize(issues.length, 'problem')} (${pluralize(issues.length, 'error')})`,
    fixableCount > 0 &&
      `  ${pluralize(fixableCount, 'error')} potentially fixable with the \`--fix\` option.`,
  ]
    .filter(Boolean)
    .join('\n');

  const docs = styleText('dim', `Rule details: ${RULES_URL}<rule>/`);

  return `\n${blocks.join('\n\n')}\n\n${styleText(['red', 'bold'], summary)}\n\n${docs}\n`;
}

/**
 * Returns the position of a key in file order. Keys follow the source locale,
 * keys that only exist in another locale come after them.
 */
function getPositions({ source, targets }: RuleContext) {
  const positions = new Map<string, number>([['', -1]]);

  for (const { messages } of [source, ...targets]) {
    walkMessages(messages, (key) => {
      if (!positions.has(key)) positions.set(key, positions.size);
    });
  }

  return (key: string) => positions.get(key) ?? positions.size;
}

/** Problems of the whole file have an empty key, shown as `(root)`. */
function getKeyLabel(key: string): string {
  return key || '(root)';
}

function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
