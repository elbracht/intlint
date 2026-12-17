import { spawnSync } from 'node:child_process';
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
