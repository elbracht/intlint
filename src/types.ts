import type { rules } from './rules/index.ts';

/** A messages file: nested objects with ICU messages as leaves. */
export type Messages = { [key: string]: string | Messages };

/** The messages of one locale. */
export type Catalog = {
  locale: string;
  /** Absolute path of the messages file. */
  file: string;
  messages: Messages;
  /**
   * Text of the messages file. A fix that changes `messages` also updates it,
   * `--fix` writes it to files whose text changed.
   */
  content: string;
};

/** Everything a rule gets to check. */
export type RuleContext = {
  /** The catalog of the source locale, all other locales refer to it. */
  source: Catalog;
  /** The catalogs of all other locales. */
  targets: Catalog[];
  /** The directory of the config file, paths in options are relative to it. */
  rootDir: string;
};

/** A problem a rule found. */
export type RuleIssue = {
  locale: string;
  /** Dot path of the affected key, empty for the root object. */
  key: string;
  message: string;
};

/** A problem with everything needed to report it. */
export type Issue = RuleIssue & {
  rule: RuleName;
  file: string;
  fixable: boolean;
};

/**
 * A rule checks the catalogs and returns its problems. A rule with `fix`
 * changes the catalogs so that `check` finds no more problems.
 */
export type Rule<Options> = {
  /**
   * Checks the options from the config and returns the first problem, e.g.
   * `keys must be a pattern or an array of patterns`. Rules without
   * `validate` take no options and are enabled with `true`.
   */
  validate?: (options: unknown) => string | undefined;
  check: (context: RuleContext, options: Options) => RuleIssue[];
  fix?: (context: RuleContext, options: Options) => void;
};

type Rules = typeof rules;

export type RuleName = keyof Rules;

type RuleOptions<Name extends RuleName> =
  Rules[Name] extends Rule<infer Options> ? Options : never;

export type Config = {
  /**
   * Directory of the messages files, one `<locale>.json` per locale.
   * Relative to the config file.
   */
  messages: string;
  /** The locale all other locales refer to. */
  sourceLocale: string;
  /**
   * Enabled rules with their options. Rules that are not listed or set to
   * `false` are off.
   */
  rules: { [Name in RuleName]?: RuleOptions<Name> | false };
};
