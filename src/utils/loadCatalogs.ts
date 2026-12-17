import fs from 'node:fs';
import path from 'node:path';
import type { Catalog, Config, Messages } from '../types.ts';

/**
 * Reads every `<locale>.json` in the messages directory and splits them into
 * the source catalog and the catalogs of all other locales.
 */
export default function loadCatalogs(
  rootDir: string,
  config: Config,
): { source: Catalog; targets: Catalog[] } {
  const directory = path.join(rootDir, config.messages);

  if (!fs.statSync(directory, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Messages directory not found: ${directory}`);
  }

  const catalogs = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => path.join(directory, file))
    // Skips folders named like `x.json`, follows symlinks to files.
    .filter((filePath) => fs.statSync(filePath).isFile())
    .map((filePath): Catalog => {
      const content = fs.readFileSync(filePath, 'utf-8');
      const messages = parseJson(content, filePath);
      assertMessages(messages, filePath);
      return {
        locale: path.basename(filePath, '.json'),
        file: filePath,
        messages,
        content,
      };
    });

  const source = catalogs.find(({ locale }) => locale === config.sourceLocale);

  if (!source) {
    throw new Error(
      `No messages file for the source locale ${config.sourceLocale} in ${directory}`,
    );
  }

  return {
    source,
    targets: catalogs.filter((catalog) => catalog !== source),
  };
}

/** Parses a JSON file. A UTF-8 byte order mark, as some editors write it, is skipped. */
function parseJson(content: string, file: string): unknown {
  try {
    return JSON.parse(content.replace(/^\uFEFF/, ''));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new Error(`${file}: ${error.message}`, { cause: error });
  }
}

function assertMessages(
  value: unknown,
  file: string,
  key = '',
): asserts value is Messages {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(
      key
        ? `${file}: ${key} must be a text or an object`
        : `${file}: the root must be an object`,
    );
  }

  for (const [name, entry] of Object.entries(value)) {
    const entryKey = key ? `${key}.${name}` : name;

    // Dots separate nested keys, a dot inside a name would be ambiguous.
    if (name.includes('.')) {
      throw new Error(
        `${file}: ${entryKey} must not contain ".", nest the keys instead`,
      );
    }

    if (typeof entry !== 'string') {
      assertMessages(entry, file, entryKey);
    }
  }
}
