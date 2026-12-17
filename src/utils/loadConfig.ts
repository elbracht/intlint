import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Config } from '../types.ts';

import validateConfig from './validateConfig.ts';

export const CONFIG_FILES = [
  'intlint.config.mts',
  'intlint.config.ts',
  'intlint.config.js',
  'intlint.config.mjs',
];

/**
 * Loads the config from the given path, or the first config file in the
 * working directory. Returns the config and the directory it lives in, paths
 * in the config are relative to it.
 */
export default async function loadConfig(
  cwd: string,
  configPath?: string,
): Promise<{ config: Config; rootDir: string }> {
  const file = configPath
    ? path.resolve(cwd, configPath)
    : CONFIG_FILES.map((name) => path.join(cwd, name)).find((candidate) =>
        fs.existsSync(candidate),
      );

  if (!file) {
    throw new Error(
      `No config file found in ${cwd}. Create one of: ${CONFIG_FILES.join(', ')}`,
    );
  }

  if (!fs.existsSync(file)) {
    throw new Error(`Config file not found: ${file}`);
  }

  const module: { default?: unknown } = await importConfig(file);

  if (module.default === undefined) {
    throw new Error(`${file} must export the config as default export`);
  }

  const config = module.default;
  validateConfig(config, file);

  return { config, rootDir: path.dirname(file) };
}

/**
 * Imports the config file. In CommonJS projects, Node loads `.ts` and `.js`
 * files as CommonJS, so `import` fails there. The error explains the fix.
 */
async function importConfig(file: string): Promise<{ default?: unknown }> {
  try {
    return await import(pathToFileURL(file).href);
  } catch (error) {
    if (
      error instanceof SyntaxError &&
      error.message.includes('outside a module')
    ) {
      throw new Error(
        `${path.basename(file)} is loaded as CommonJS. Rename it to intlint.config.mts, or set "type": "module" in package.json.`,
        { cause: error },
      );
    }
    throw error;
  }
}
