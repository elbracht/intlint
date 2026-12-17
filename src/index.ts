export { default as defineConfig } from './defineConfig.ts';

export type { Config, Messages, RuleName } from './types.ts';
export type { KeyAllowedOptions } from './rules/keyAllowed.ts';
export type { KeyOrderGroup, KeyOrderOptions } from './rules/keyOrder.ts';
export type { KeyPathOptions, KeyPathSource } from './rules/keyPath.ts';
export type { KeySuffixOptions } from './rules/keySuffix.ts';
export type { ValueEmptyOptions } from './rules/valueEmpty.ts';
export type { ValuePatternOptions } from './rules/valuePattern.ts';
export type { ValueTypeOptions } from './rules/valueType.ts';
