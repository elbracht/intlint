import type { Rule, RuleIssue } from '../types.ts';
import type { MessageNode } from '../utils/parseMessage.ts';

import getValue from '../utils/getValue.ts';
import parseMessage from '../utils/parseMessage.ts';
import walkMessages from '../utils/walkMessages.ts';

/** What a text needs from the code to be rendered. */
type Signature = {
  /** Placeholder → its types, e.g. `count` → `plural`. */
  args: Map<string, Set<string>>;
  /** Rich text tags, e.g. `bold`. */
  tags: Set<string>;
  /** Select placeholder → its cases, e.g. `unit` → `hours`, `other`. */
  cases: Map<string, Set<string>>;
};

/**
 * icu-args: texts of other locales use the same placeholders with the same
 * types, the same rich text tags and the same select cases as the source
 * locale. Plural cases are not compared, they depend on the language. Texts
 * that are empty or invalid are skipped, see `locale-untranslated` and
 * `icu-syntax`.
 */
export const icuArgs: Rule<true> = {
  check({ source, targets }) {
    return targets.flatMap((target) => {
      const issues: RuleIssue[] = [];

      walkMessages(source.messages, (key, sourceValue) => {
        const targetValue = getValue(target.messages, key);
        if (typeof sourceValue !== 'string' || typeof targetValue !== 'string')
          return;
        if (sourceValue.trim() === '' || targetValue.trim() === '') return;

        const sourceResult = parseMessage(sourceValue);
        const targetResult = parseMessage(targetValue);
        if (!sourceResult.nodes || !targetResult.nodes) return;

        const messages = compare(
          getSignature(sourceResult.nodes),
          getSignature(targetResult.nodes),
          source.locale,
        );

        for (const message of messages) {
          issues.push({ locale: target.locale, key, message });
        }
      });

      return issues;
    });
  },
};

function compare(
  source: Signature,
  target: Signature,
  sourceLocale: string,
): string[] {
  const messages: string[] = [];

  for (const [name, types] of source.args) {
    const targetTypes = target.args.get(name);

    if (!targetTypes) {
      messages.push(`Missing placeholder {${name}}`);
    } else if (!isSameSet(types, targetTypes)) {
      messages.push(
        `Placeholder {${name}} must be ${joinTypes(types)} like in ${sourceLocale}`,
      );
    }
  }

  for (const name of target.args.keys()) {
    if (!source.args.has(name)) {
      messages.push(`Unknown placeholder {${name}}, not in ${sourceLocale}`);
    }
  }

  for (const tag of source.tags) {
    if (!target.tags.has(tag)) messages.push(`Missing tag <${tag}>`);
  }

  for (const tag of target.tags) {
    if (!source.tags.has(tag)) {
      messages.push(`Unknown tag <${tag}>, not in ${sourceLocale}`);
    }
  }

  for (const [name, cases] of source.cases) {
    const targetCases = target.cases.get(name);
    if (!targetCases) continue;

    for (const option of cases) {
      if (!targetCases.has(option)) {
        messages.push(`Missing case "${option}" in {${name}}`);
      }
    }

    for (const option of targetCases) {
      if (!cases.has(option)) {
        messages.push(
          `Unknown case "${option}" in {${name}}, not in ${sourceLocale}`,
        );
      }
    }
  }

  return messages;
}

function getSignature(
  nodes: MessageNode[],
  signature: Signature = { args: new Map(), tags: new Set(), cases: new Map() },
): Signature {
  for (const node of nodes) {
    switch (node.type) {
      case 'tag':
        signature.tags.add(node.name);
        getSignature(node.children, signature);
        break;
      case 'argument':
        addToMap(signature.args, node.name, `a ${node.format}`);
        break;
      case 'select':
        addToMap(signature.args, node.name, 'a select');
        for (const { selector, nodes: optionNodes } of node.options) {
          addToMap(signature.cases, node.name, selector);
          getSignature(optionNodes, signature);
        }
        break;
      case 'plural':
        addToMap(
          signature.args,
          node.name,
          node.ordinal ? 'a selectordinal' : 'a plural',
        );
        for (const { nodes: optionNodes } of node.options) {
          getSignature(optionNodes, signature);
        }
        break;
      default:
        break;
    }
  }

  return signature;
}

function addToMap(map: Map<string, Set<string>>, key: string, value: string) {
  const set = map.get(key) ?? new Set();
  set.add(value);
  map.set(key, set);
}

function isSameSet(a: Set<string>, b: Set<string>): boolean {
  return a.size === b.size && [...a].every((value) => b.has(value));
}

function joinTypes(types: Set<string>): string {
  return [...types].join(' and ');
}
