/**
 * The cli in a test: a data directory with the reference CV, and a call that answers parsed JSON.
 *
 * workspace, seed: a data directory with the reference CV 'jane' and two profiles, and a working
 * directory; seed fills a data directory the caller made.
 * call: runs oriko as a program reads it, and answers the exit code and the parsed answer.
 * terminal, piped: run oriko as a person at a terminal sees it, or as a program reads it, as text.
 * NEW_CV: the input of a second CV, 'erika'.
 *
 * A call runs through run() of adx's test kit, with ORIKO_HOME at the test's data directory, since
 * a group alone and schema take no --home; adx then names that directory in every command. A test
 * stands in for LibreOffice with a mock of the program `soffice`, and for the web with a mock of
 * the remote `web`, which the kit answers from; without one no request goes out and no program
 * starts, unless the test names the program in `programs`.
 *
 * @example const { exitCode, answer } = await call(workspace(), ['plan']);
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Mock, Program } from '@honeyglass/adx';
import { run } from '@honeyglass/adx/test';
import { z } from 'zod';
import { oriko } from '../../cli/oriko.ts';
import { FIXTURE_URL, photo } from './fixture.ts';

const Answer = z.looseObject({
  ok: z.boolean(),
  // An issue of adx at no field, such as UNKNOWN_COMMAND, has no path.
  issues: z
    .array(
      z.looseObject({
        code: z.string(),
        path: z.string().optional(),
        command: z.string().optional(),
      }),
    )
    .optional(),
  // Only a success names its next steps.
  next: z
    .array(
      z.strictObject({
        description: z.string(),
        command: z.string().optional(),
        requires: z.array(z.string()).optional(),
      }),
    )
    .optional(),
});

/** The data directory and the working directory of a test, its mocks, and the programs that run. */
export type Space = { home: string; cwd: string; mocks?: Mock[]; programs?: Program[] };

export const workspace = (): Space => {
  const home = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  const cwd = mkdtempSync(join(tmpdir(), 'oriko-cwd-'));
  seed(home);
  return { home, cwd };
};

/** Fills the data directory `home` with the reference CV 'jane', its photo and two profiles. */
export const seed = (home: string) => {
  mkdirSync(join(home, 'cvs'), { recursive: true });
  const master = readFileSync(FIXTURE_URL, 'utf8').replace('"photo.png"', '"cvs/jane.png"');
  writeFileSync(join(home, 'cvs', 'jane.json'), master);
  writeFileSync(join(home, 'cvs', 'jane.png'), photo());
  mkdirSync(join(home, 'profiles'));
  writeFileSync(
    join(home, 'profiles', 'acme.json'),
    JSON.stringify({ cv: 'jane', blocks: { freelance: { hidden: true } } }),
  );
  writeFileSync(
    join(home, 'profiles', 'broken.json'),
    JSON.stringify({ blocks: { nobody: { hidden: true } } }),
  );
};

export const call = async (space: Space, argv: string[], stdin: string | null = null) => {
  const { exitCode, stdout } = await ran(space, argv, stdin, false);
  const answer = Answer.parse(JSON.parse(stdout));
  return { exitCode, answer, codes: answer.issues?.map(issue => issue.code) ?? [] };
};

export const terminal = async (space: Space, argv: string[]) =>
  (await ran(space, argv, null, true)).stdout;

export const piped = async (space: Space, argv: string[]) =>
  (await ran(space, argv, null, false)).stdout;

// The variable places the data directory for every call, oriko alone too; a --home of the call
// wins.
const ran = (space: Space, argv: string[], stdin: string | null, tty: boolean) =>
  run(oriko, argv, {
    env: { ORIKO_HOME: space.home },
    cwd: space.cwd,
    stdin,
    tty,
    mocks: space.mocks ?? [],
    programs: space.programs ?? [],
  });

export const NEW_CV = JSON.stringify({
  language: 'de',
  firstName: 'Erika',
  lastName: 'Muster',
  role: 'Entwicklerin',
});
