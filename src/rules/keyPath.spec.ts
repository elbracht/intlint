import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { KeyPathOptions } from './keyPath.ts';

import createContext from '../mocks/createContext.ts';
import { keyPath } from './keyPath.ts';

const options: KeyPathOptions = {
  'components.*': { path: 'components/*/' },
  'emails.*': { path: 'emails/*Email.tsx', case: 'camel' },
};

describe('keyPath', () => {
  let rootDir: string;

  beforeAll(() => {
    rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'key-path-'));
    fs.mkdirSync(path.join(rootDir, 'components/Map'), { recursive: true });
    fs.mkdirSync(path.join(rootDir, 'components/forms/TextField'), {
      recursive: true,
    });
    fs.mkdirSync(path.join(rootDir, 'emails'));
    fs.writeFileSync(path.join(rootDir, 'emails/SignInEmail.tsx'), '');
    fs.writeFileSync(path.join(rootDir, 'emails/account-deletedEmail.tsx'), '');
    fs.writeFileSync(path.join(rootDir, 'emails/styles.ts'), '');
  });

  afterAll(() => {
    fs.rmSync(rootDir, { recursive: true });
  });

  it('should find no problems if all keys match a folder or file', () => {
    const context = createContext(
      {
        components: { Map: {} },
        emails: { signIn: {}, accountDeleted: {} },
      },
      undefined,
      rootDir,
    );

    expect(keyPath.check(context, options)).toEqual([]);
  });

  it('should report keys without a matching folder or file', () => {
    const context = createContext(
      { components: { Mapp: {}, forms: {} }, emails: { styles: {} } },
      undefined,
      rootDir,
    );

    expect(keyPath.check(context, options)).toEqual([
      {
        locale: 'en',
        key: 'components.Mapp',
        message: 'No match for components/*/',
      },
      {
        locale: 'en',
        key: 'emails.styles',
        message: 'No match for emails/*Email.tsx',
      },
    ]);
  });

  it('should match folders in subfolders with **', () => {
    const context = createContext(
      { components: { TextField: {} } },
      undefined,
      rootDir,
    );

    expect(
      keyPath.check(context, { 'components.*': { path: 'components/**/*/' } }),
    ).toEqual([]);
  });

  it('should report every key if the directory does not exist', () => {
    const context = createContext(
      { components: { Map: {} } },
      undefined,
      rootDir,
    );

    expect(
      keyPath.check(context, { 'components.*': { path: 'component/*/' } }),
    ).toEqual([
      {
        locale: 'en',
        key: 'components.Map',
        message: 'No match for component/*/',
      },
    ]);
  });

  it('should throw if the path does not contain exactly one *', () => {
    const context = createContext({}, undefined, rootDir);

    expect(() =>
      keyPath.check(context, { 'emails.*': { path: 'emails/*/*.tsx' } }),
    ).toThrow('key-path: emails/*/*.tsx must contain exactly one *');
  });

  it('should validate the options', () => {
    expect(keyPath.validate?.(options)).toBeUndefined();
    expect(keyPath.validate?.({ 'a.*': 'src/*/' })).toBe(
      '"a.*" must be an object with a path',
    );
    expect(
      keyPath.validate?.({ 'a.*': { path: 'src/*/', case: 'upper' } }),
    ).toBe('"a.*": case must be one of "camel", "pascal", "kebab", "snake"');
  });

  it.each([
    ['pascal', { SignIn: {}, AccountDeleted: {} }],
    ['kebab', { 'sign-in': {}, 'account-deleted': {} }],
    ['snake', { sign_in: {}, account_deleted: {} }],
  ] as const)('should convert names to %s case', (nameCase, emails) => {
    const context = createContext({ emails }, undefined, rootDir);

    expect(
      keyPath.check(context, {
        'emails.*': { path: 'emails/*Email.tsx', case: nameCase },
      }),
    ).toEqual([]);
  });
});
