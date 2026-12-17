import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import loadConfig from './loadConfig.ts';

describe('loadConfig', () => {
  let cwd: string;

  const writeConfig = (file: string, messages: string) =>
    fs.writeFileSync(
      path.join(cwd, file),
      `export default { messages: '${messages}', sourceLocale: 'en', rules: {} };`,
    );

  beforeEach(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'load-config-'));
  });

  afterEach(() => {
    fs.rmSync(cwd, { recursive: true });
  });

  it('should load the first config file in the working directory', async () => {
    writeConfig('intlint.config.mjs', 'from-mjs');
    writeConfig('intlint.config.js', 'from-js');

    const { config, rootDir } = await loadConfig(cwd);

    expect(config.messages).toBe('from-js');
    expect(rootDir).toBe(cwd);
  });

  it('should resolve --config against the working directory', async () => {
    fs.mkdirSync(path.join(cwd, 'config'));
    writeConfig('config/intlint.config.mjs', 'messages');

    const { rootDir } = await loadConfig(cwd, 'config/intlint.config.mjs');

    expect(rootDir).toBe(path.join(cwd, 'config'));
  });

  it('should throw if there is no config file', async () => {
    await expect(loadConfig(cwd)).rejects.toThrow(
      `No config file found in ${cwd}`,
    );
  });

  it('should throw if the given config file does not exist', async () => {
    await expect(loadConfig(cwd, 'missing.mjs')).rejects.toThrow(
      `Config file not found: ${path.join(cwd, 'missing.mjs')}`,
    );
  });

  it('should throw if the config has no default export', async () => {
    fs.writeFileSync(path.join(cwd, 'intlint.config.mjs'), 'export {};');

    await expect(loadConfig(cwd)).rejects.toThrow(
      'must export the config as default export',
    );
  });
});
