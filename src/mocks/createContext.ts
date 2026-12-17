import type { Messages, RuleContext } from '../types.ts';

/** Creates a context with an `en` source catalog and `de` as other locale. */
export default function createContext(
  source: Messages,
  target?: Messages,
  rootDir = '/',
): RuleContext {
  return {
    source: { locale: 'en', file: '/en.json', messages: source },
    targets: target
      ? [{ locale: 'de', file: '/de.json', messages: target }]
      : [],
    rootDir,
  };
}
