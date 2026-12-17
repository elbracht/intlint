import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import writeCatalog from './writeCatalog.ts';

describe('writeCatalog', () => {
  let file: string;

  beforeEach(() => {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'write-catalog-'));
    file = path.join(rootDir, 'en.json');
  });

  afterEach(() => {
    fs.rmSync(path.dirname(file), { recursive: true });
  });

  it('should write the content of the catalog', () => {
    fs.writeFileSync(file, '{}');

    writeCatalog({
      locale: 'en',
      file,
      messages: {},
      content: '{\n\t"a": "b"\n}',
    });

    expect(fs.readFileSync(file, 'utf-8')).toBe('{\n\t"a": "b"\n}');
  });

  it('should not touch the file if the content is unchanged', () => {
    fs.writeFileSync(file, '{\n    "title": "Title"\n}');
    const writeSpy = vi.spyOn(fs, 'writeFileSync');

    writeCatalog({
      locale: 'en',
      file,
      messages: { title: 'Title' },
      content: '{\n    "title": "Title"\n}',
    });

    expect(writeSpy).not.toHaveBeenCalled();
    writeSpy.mockRestore();
  });
});
