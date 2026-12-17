import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Config } from '../types.ts';

import loadCatalogs from './loadCatalogs.ts';

const config: Config = { messages: 'messages', sourceLocale: 'en', rules: {} };

describe('loadCatalogs', () => {
  let rootDir: string;

  const writeMessages = (file: string, content: unknown) =>
    fs.writeFileSync(
      path.join(rootDir, 'messages', file),
      JSON.stringify(content),
    );

  beforeEach(() => {
    rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'load-catalogs-'));
    fs.mkdirSync(path.join(rootDir, 'messages'));
  });

  afterEach(() => {
    fs.rmSync(rootDir, { recursive: true });
  });

  it('should split the catalogs into source and other locales', () => {
    writeMessages('de.json', { title: 'Titel' });
    writeMessages('en.json', { title: 'Title' });
    writeMessages('fr.json', { title: 'Titre' });
    fs.writeFileSync(path.join(rootDir, 'messages', 'README.md'), '');

    const { source, targets } = loadCatalogs(rootDir, config);

    expect(source).toEqual({
      locale: 'en',
      file: path.join(rootDir, 'messages', 'en.json'),
      messages: { title: 'Title' },
      content: '{"title":"Title"}',
    });
    expect(targets.map(({ locale }) => locale)).toEqual(['de', 'fr']);
  });

  it('should throw if the messages directory does not exist', () => {
    expect(() =>
      loadCatalogs(rootDir, { ...config, messages: 'missing' }),
    ).toThrow(`Messages directory not found: ${path.join(rootDir, 'missing')}`);
  });

  it('should skip folders that are named like a messages file', () => {
    writeMessages('en.json', { title: 'Title' });
    fs.mkdirSync(path.join(rootDir, 'messages', 'de.json'));

    expect(loadCatalogs(rootDir, config).targets).toEqual([]);
  });

  it('should read files that start with a byte order mark', () => {
    fs.writeFileSync(
      path.join(rootDir, 'messages', 'en.json'),
      '\uFEFF{ "title": "Title" }',
    );

    expect(loadCatalogs(rootDir, config).source.messages).toEqual({
      title: 'Title',
    });
  });

  it('should throw if the source locale has no file', () => {
    writeMessages('de.json', {});

    expect(() => loadCatalogs(rootDir, config)).toThrow(
      'No messages file for the source locale en',
    );
  });

  it('should throw with the file name on invalid JSON', () => {
    fs.writeFileSync(path.join(rootDir, 'messages', 'en.json'), '{ "a": ');

    expect(() => loadCatalogs(rootDir, config)).toThrow(
      `${path.join(rootDir, 'messages', 'en.json')}: `,
    );
  });

  it('should throw on keys that contain a dot', () => {
    writeMessages('en.json', { app: { 'home.title': 'Home' } });

    expect(() => loadCatalogs(rootDir, config)).toThrow(
      'app.home.title must not contain ".", nest the keys instead',
    );
  });

  it('should throw on values that are neither texts nor objects', () => {
    writeMessages('en.json', { app: { count: 1 } });

    expect(() => loadCatalogs(rootDir, config)).toThrow(
      'app.count must be a text or an object',
    );
  });
});
