#!/usr/bin/env node
/**
 * Lints the messages files with the rules of the config. With `--fix`,
 * fixable problems are fixed first. Exit codes: 0 without problems, 1 with
 * problems, 2 if the config, a messages file or the arguments are invalid.
 */
import { parseArgs, styleText } from 'node:util';

import packageJson from '../package.json' with { type: 'json' };
import formatReport from './utils/formatReport.ts';
import loadCatalogs from './utils/loadCatalogs.ts';
import loadConfig, { CONFIG_FILES } from './utils/loadConfig.ts';
import runRules from './utils/runRules.ts';
import writeCatalog from './utils/writeCatalog.ts';

const HELP = `Usage: intlint [options]

Lints ICU message files with the rules of your config.

Options:
  -c, --config <path>  Path to the config file
                       (default: ${CONFIG_FILES.join(', ')})
      --fix            Fix fixable problems and write the files
  -h, --help           Show this help
  -v, --version        Show the version

Docs: ${packageJson.homepage}`;

try {
  const { values } = parseArgs({
    options: {
      config: { type: 'string', short: 'c' },
      fix: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
      version: { type: 'boolean', short: 'v', default: false },
    },
  });

  if (values.help) {
    console.log(HELP);
  } else if (values.version) {
    console.log(packageJson.version);
  } else {
    const cwd = process.cwd();
    const { config, rootDir } = await loadConfig(cwd, values.config);
    const context = { ...loadCatalogs(rootDir, config), rootDir };
    const issues = runRules(context, config, values.fix);

    if (values.fix) {
      [context.source, ...context.targets].forEach(writeCatalog);
    }

    if (issues.length > 0) {
      console.log(formatReport(issues, context, cwd));
      process.exitCode = 1;
    }
  }
} catch (error) {
  if (!(error instanceof Error)) throw error;

  console.error(`\n${styleText(['red', 'bold'], `✖ ${error.message}`)}\n`);
  process.exitCode = 2;
}
