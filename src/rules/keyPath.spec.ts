import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { KeyPathOptions } from './keyPath.ts';

import createContext from '../mocks/createContext.ts';
import { keyPath } from './keyPath.ts';

const options: KeyPathOptions = [
  { keys: 'components.*', path: 'components/*/' },
  { keys: 'emails.*', path: 'emails/*Email.tsx', case: 'camel' },
];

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
      keyPath.check(context, [
        { keys: 'components.*', path: 'components/**/*/' },
      ]),
    ).toEqual([]);
  });

  it('should report every key if the directory does not exist', () => {
    const context = createContext(
      { components: { Map: {} } },
      undefined,
      rootDir,
    );

    expect(
      keyPath.check(context, [{ keys: 'components.*', path: 'component/*/' }]),
    ).toEqual([
      {
        locale: 'en',
        key: 'components.Map',
        message: 'No match for component/*/',
      },
    ]);
  });

  it('should check all patterns of an entry', () => {
    const context = createContext(
      { components: { Map: {} }, stories: { Mapp: {} } },
      undefined,
      rootDir,
    );

    expect(
      keyPath.check(context, [
        { keys: ['components.*', 'stories.*'], path: 'components/*/' },
      ]),
    ).toEqual([
      {
        locale: 'en',
        key: 'stories.Mapp',
        message: 'No match for components/*/',
      },
    ]);
  });

  it('should skip keys matching ignore', () => {
    const context = createContext(
      { components: { Map: {}, shared: {} } },
      undefined,
      rootDir,
    );

    expect(
      keyPath.check(context, [
        {
          keys: 'components.*',
          path: 'components/*/',
          ignore: 'components.shared',
        },
      ]),
    ).toEqual([]);
  });

  it('should validate the options', () => {
    expect(keyPath.validate?.(options)).toBeUndefined();
    expect(keyPath.validate?.({ 'a.*': { path: 'src/*/' } })).toBe(
      'options must be an array of entries',
    );
    expect(keyPath.validate?.([{ keys: 'a.*' }])).toBe(
      'entry 0: path must be a string',
    );
    expect(keyPath.validate?.([{ keys: 'a.*', path: 'src/*/*.tsx' }])).toBe(
      'entry 0: path must contain exactly one *',
    );
    expect(keyPath.validate?.([{ keys: 'a.*', path: 'src/**/*/' }])).toBe(
      undefined,
    );
    expect(
      keyPath.validate?.([{ keys: 'a.*', path: 'src/*/', case: 'upper' }]),
    ).toBe('entry 0: case must be one of "camel", "pascal", "kebab", "snake"');
    expect(
      keyPath.validate?.([{ keys: 'a.*', path: 'src/*/', ignore: 1 }]),
    ).toBe('entry 0: ignore must be a pattern or an array of patterns');
    expect(keyPath.validate?.([{ key: 'a.*', path: 'src/*/' }])).toBe(
      'entry 0 has an unknown option "key"',
    );
  });

  it.each([
    ['pascal', { SignIn: {}, AccountDeleted: {} }],
    ['kebab', { 'sign-in': {}, 'account-deleted': {} }],
    ['snake', { sign_in: {}, account_deleted: {} }],
  ] as const)('should convert names to %s case', (nameCase, emails) => {
    const context = createContext({ emails }, undefined, rootDir);

    expect(
      keyPath.check(context, [
        { keys: 'emails.*', path: 'emails/*Email.tsx', case: nameCase },
      ]),
    ).toEqual([]);
  });
});
