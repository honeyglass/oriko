/**
 * The cli in a test: a data folder with the reference CV, and a call that answers parsed JSON.
 *
 * workspace, seed: a data folder with the reference CV 'jane' and two profiles, and a working
 * directory; seed fills a data folder the caller made.
 * call: runs oriko as a program reads it, and answers the exit code and the parsed answer.
 * terminal, piped: run oriko as a person at a terminal sees it, or as a program reads it, as text.
 * NEW_CV: the input of a second CV, 'erika'.
 *
 * A call runs through run() of adx's test kit, with ORIKO_HOME at the test's data folder, since
 * a group alone and schema take no --home; adx then names that folder in every command. A test
 * stands in for LibreOffice with a fake of the program `soffice`, and for the web with a fake of
 * the remote `web`, which the kit answers from; without one no request goes out and no program
 * starts, unless the test names the program in `programs`.
 *
 * @example const { exit, answer } = await call(workspace(), ['plan']);
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Fake, Program } from '@honeyglass/adx';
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
        does: z.string(),
        command: z.string().optional(),
        needs: z.array(z.string()).optional(),
      }),
    )
    .optional(),
});

/** The data folder and the working directory of a test, its fakes, and the programs that run. */
export type Space = { home: string; cwd: string; fakes?: Fake[]; programs?: Program[] };

export const workspace = (): Space => {
  const home = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  const cwd = mkdtempSync(join(tmpdir(), 'oriko-cwd-'));
  seed(home);
  return { home, cwd };
};

/** Fills the data folder `home` with the reference CV 'jane', its photo and two profiles. */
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
  const { exit, out } = await ran(space, argv, stdin, false);
  const answer = Answer.parse(JSON.parse(out));
  return { exit, answer, codes: answer.issues?.map(issue => issue.code) ?? [] };
};

export const terminal = async (space: Space, argv: string[]) =>
  (await ran(space, argv, null, true)).out;

export const piped = async (space: Space, argv: string[]) =>
  (await ran(space, argv, null, false)).out;

// The variable places the data folder for every call, oriko alone too; a --home of the call wins.
const ran = (space: Space, argv: string[], stdin: string | null, tty: boolean) =>
  run(oriko, argv, {
    env: { ORIKO_HOME: space.home },
    cwd: space.cwd,
    stdin,
    tty,
    fakes: space.fakes ?? [],
    programs: space.programs ?? [],
  });

export const NEW_CV = JSON.stringify({
  language: 'de',
  firstName: 'Erika',
  lastName: 'Muster',
  role: 'Entwicklerin',
});
