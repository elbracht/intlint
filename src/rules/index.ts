import { icuArgs } from './icuArgs.ts';
import { icuSyntax } from './icuSyntax.ts';
import { keyAllowed } from './keyAllowed.ts';
import { keyOrder } from './keyOrder.ts';
import { keyPath } from './keyPath.ts';
import { keySuffix } from './keySuffix.ts';
import { localeSync } from './localeSync.ts';
import { localeUntranslated } from './localeUntranslated.ts';
import { valueEmpty } from './valueEmpty.ts';
import { valuePattern } from './valuePattern.ts';
import { valueType } from './valueType.ts';

/**
 * All rules by name. Fixes run in this order, so `key-order` sorts the source
 * locale before `locale-sync` copies its order to the other locales.
 */
export const rules = {
  'key-order': keyOrder,
  'key-allowed': keyAllowed,
  'key-path': keyPath,
  'key-suffix': keySuffix,
  'value-type': valueType,
  'value-empty': valueEmpty,
  'value-pattern': valuePattern,
  'icu-syntax': icuSyntax,
  'icu-args': icuArgs,
  'locale-sync': localeSync,
  'locale-untranslated': localeUntranslated,
};
