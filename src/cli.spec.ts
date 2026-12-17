import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');

function runCli(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['src/cli.ts', ...args],
    { cwd: rootDir, encoding: 'utf-8', env: { ...process.env, NO_COLOR: '1' } },
  );
  return { status, stdout, stderr };
}

describe('cli', () => {
  it('should report the problems of the playground', () => {
    const { status, stdout } = runCli(
      '--config',
      'playground/intlint.config.mts',
    );

    expect(status).toBe(1);
    expect(stdout).toMatchSnapshot();
  });

  it('should print the help', () => {
    const { status, stdout } = runCli('--help');

    expect(status).toBe(0);
    expect(stdout).toContain('Usage: intlint [options]');
  });

  it('should print the version', () => {
    const { status, stdout } = runCli('--version');

    expect(status).toBe(0);
    expect(stdout.trim()).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('should format all messages files on fix', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-fix-'));
    const file = path.join(dir, 'messages', 'en.json');
    fs.mkdirSync(path.dirname(file));
    fs.writeFileSync(file, '{\n    "title": "Caf\\u00e9"\n}');
    fs.writeFileSync(
      path.join(dir, 'intlint.config.mjs'),
      "export default { messages: 'messages', sourceLocale: 'en', rules: { 'icu-syntax': true } };",
    );

    const { status } = runCli(
      '--config',
      path.join(dir, 'intlint.config.mjs'),
      '--fix',
    );

    expect(status).toBe(0);
    expect(fs.readFileSync(file, 'utf-8')).toBe('{\n  "title": "Café"\n}\n');
    fs.rmSync(dir, { recursive: true });
  });

  it('should exit with 2 for an unknown rule in the config', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-config-'));
    fs.writeFileSync(
      path.join(dir, 'intlint.config.mjs'),
      "export default { messages: 'messages', sourceLocale: 'en', rules: { 'icu-sytnax': true } };",
    );

    const { status, stderr } = runCli(
      '--config',
      path.join(dir, 'intlint.config.mjs'),
    );

    expect(status).toBe(2);
    expect(stderr).toContain(
      'unknown rule "icu-sytnax", did you mean "icu-syntax"?',
    );
    fs.rmSync(dir, { recursive: true });
  });

  it('should exit with 2 and name the file for invalid JSON', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-json-'));
    const file = path.join(dir, 'messages', 'en.json');
    fs.mkdirSync(path.dirname(file));
    fs.writeFileSync(file, '{ "title": ');
    fs.writeFileSync(
      path.join(dir, 'intlint.config.mjs'),
      "export default { messages: 'messages', sourceLocale: 'en', rules: {} };",
    );

    const { status, stderr } = runCli(
      '--config',
      path.join(dir, 'intlint.config.mjs'),
    );

    expect(status).toBe(2);
    expect(stderr).toContain(`${file}: `);
    fs.rmSync(dir, { recursive: true });
  });

  it('should exit with 2 if the config file does not exist', () => {
    const { status, stderr } = runCli('--config', 'missing.config.ts');

    expect(status).toBe(2);
    expect(stderr).toContain('Config file not found');
  });

  it('should exit with 2 for unknown options', () => {
    const { status, stderr } = runCli('--unknown');

    expect(status).toBe(2);
    expect(stderr).toContain("Unknown option '--unknown'");
  });
});
