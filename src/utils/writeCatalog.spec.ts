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

  it('should write the messages as formatted JSON with a final newline', () => {
    fs.writeFileSync(file, '{}');

    writeCatalog({ locale: 'en', file, messages: { title: 'Title' } });

    expect(fs.readFileSync(file, 'utf-8')).toBe('{\n  "title": "Title"\n}\n');
  });

  it('should not touch the file if the content is unchanged', () => {
    fs.writeFileSync(file, '{\n  "title": "Title"\n}\n');
    const before = fs.statSync(file).mtimeMs;
    const writeSpy = vi.spyOn(fs, 'writeFileSync');

    writeCatalog({ locale: 'en', file, messages: { title: 'Title' } });

    expect(writeSpy).not.toHaveBeenCalled();
    expect(fs.statSync(file).mtimeMs).toBe(before);
    writeSpy.mockRestore();
  });
});
