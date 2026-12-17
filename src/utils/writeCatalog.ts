import fs from 'node:fs';
import type { Catalog } from '../types.ts';

/**
 * Writes the content of the catalog to its file. The file is only touched if
 * its text differs, so files no fix changed stay as they are.
 */
export default function writeCatalog({ file, content }: Catalog): void {
  if (fs.readFileSync(file, 'utf-8') !== content) {
    fs.writeFileSync(file, content, 'utf-8');
  }
}
