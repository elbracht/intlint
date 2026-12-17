import fs from 'node:fs';
import type { Catalog } from '../types.ts';

/** Writes the catalog to its file if the content changed. */
export default function writeCatalog(catalog: Catalog): void {
  const content = `${JSON.stringify(catalog.messages, null, 2)}\n`;

  if (fs.readFileSync(catalog.file, 'utf-8') !== content) {
    fs.writeFileSync(catalog.file, content, 'utf-8');
  }
}
