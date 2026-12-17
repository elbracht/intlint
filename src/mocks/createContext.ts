import type { Catalog, Messages, RuleContext } from '../types.ts';

/**
 * Creates a context with an `en` source catalog and `de` as other locale. The
 * content of both files is formatted with two spaces and a final newline.
 */
export default function createContext(
  source: Messages,
  target?: Messages,
  rootDir = '/',
): RuleContext {
  return {
    source: createCatalog('en', source),
    targets: target ? [createCatalog('de', target)] : [],
    rootDir,
  };
}

function createCatalog(locale: string, messages: Messages): Catalog {
  return {
    locale,
    file: `/${locale}.json`,
    messages,
    content: `${JSON.stringify(messages, null, 2)}\n`,
  };
}
