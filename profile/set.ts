/**
 * The command `oriko profile set` on adx: the profile of one job posting, checked, then stored.
 *
 * set: the command, which the tool lists under the words profile set.
 *
 * A profile is checked by the same check plan runs, before it is staged, so a refused profile is
 * never stored. It replaces the stored one whole, and only with --replace; the same profile again
 * writes nothing and needs no --replace, so a call sent twice passes. The answer names every part
 * it adds, changes or removes, in the profile's own words. The name and the fields fill one
 * object, so `--profile` and `--input` go together as before. A call that names no field is
 * refused: piped text that no `--input -` reads would else store an empty profile.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['profile', 'set', '--profile', 'globex', '--cv', 'jane']);
 */
import { Refused, existing, schema } from '@honeyglass/adx';
import type { File, Issue } from '@honeyglass/adx';
import { $try, trySync$ } from '@honeyglass/utils/ts';
import { z } from 'zod';
import { check } from '../core/check.ts';
import { Id, Profile } from '../core/cv.schema.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { profileFile, profileNames } from '../core/home.ts';
import { below, oversized, placedEach, placedIn, within } from '../core/issues.ts';
import type { Found, Stored } from '../core/issues.ts';
import { storedCv } from '../core/load.ts';
import { effect } from '../core/options.ts';
import { fileOf, fit } from '../core/place.ts';
import * as lists from '../core/sources.ts';
import * as issue from './issues.ts';

export const set = effect({
  description: 'stores the profile of one job posting, checked against its CV',
  global: false,
  input: z.object({ profile: Id.describe('the name of the profile'), ...Profile.shape }),
  example: { profile: 'globex', cv: 'jane', blocks: { freelance: { hidden: true } } },
  values: { profile: existing(profileNames), cv: lists.cv },
  check: input => [...oversized(input), ...(namesAField(input) ? [] : [nothingToStore()])],
  plan: async ({ profile: name, ...profile }, { files, refuse }) => {
    const cv = await storedCv(profile.cv);
    if (Array.isArray(cv)) return refuse(...cv);
    const checked = check(cv.master, profile);
    if (Array.isArray(checked)) {
      const inFile = fileOf(cv.master, profile);
      return refuse(...placedEach(checked, found => placed(inFile(found), found)));
    }
    const file = profileFile(name, 'profile');
    const stored = await storedText(file);
    const changes = changesOf(parsedOrEmpty(stored), profile);
    const written = files.write(file, textOf(profile, stored, changes));
    return { name, ...written, changes, cv: cv.name, ...fit(cv.master, profile) };
  },
});

const FIELDS = Object.keys(Profile.shape);

const namesAField = (input: object) => FIELDS.some(field => field in input);

const nothingToStore = () =>
  issue.nothingToStore
    .issue('The call names no field of the profile, only its name')
    .command(schema.step('profile set'));

/** The fields of the input a profile's own issue stands at; `cv` names the CV, whose issues lie below it. */
const OWN = ['person', 'order', 'blocks'] as const;

/**
 * The profile is the input here, so an issue it causes stands at its own field, such as
 * `blocks.nobody`, and one that lies in the CV below `cv`, so the caller need not search for the
 * wrong part.
 *
 * @param file - the file the issue lies in, as fileOf() finds it
 * @param found - the issue of the check
 * @returns the issue with the same code and message
 */
function placed(file: Stored, found: Found): Issue<'cv' | (typeof OWN)[number]> {
  const [first, ...rest] = within(found);
  const own = OWN.find(field => field === first);
  if (file === 'profile' && own !== undefined) return placedIn(file, [own, ...rest], found);
  return below('cv', found);
}

// The text of the stored profile; a link, a directory or a special file holds none, and the write
// replaces or refuses it itself.
async function storedText(file: File) {
  if (file.exists === false) return undefined;
  return $try(file.text(FILE_LIMITS.readBytes), { or: undefined, expected: isNoFile });
}

const isNoFile = (error: Error) =>
  error instanceof Refused && error.issues.every(found => found.code === 'NOT_A_FILE');

// The stored profile as a value; an unreadable one counts as empty, so every part counts as added.
function parsedOrEmpty(text: string | undefined) {
  if (text === undefined) return {};
  const value = trySync$((): unknown => JSON.parse(text));
  return value.error === null ? value.data : {};
}

/**
 * The input comes in the key order of its schema, so a profile stored before in another order
 * would differ in its bytes alone; the same content keeps the stored text, and adx writes nothing.
 *
 * @param profile - the profile of the call
 * @param stored - the text of the stored profile, if any
 * @param changes - what the profile adds, changes and removes against it
 * @returns the text to write
 */
function textOf(profile: Profile, stored: string | undefined, changes: Changes) {
  const isSame = changes.added.length + changes.changed.length + changes.removed.length === 0;
  return stored !== undefined && isSame ? stored : `${JSON.stringify(profile, null, 2)}\n`;
}

type Changes = ReturnType<typeof changesOf>;

// The parts of a profile: each top-level field, and each block or person field one level down.
function partsOf(profile: unknown) {
  const parts = new Map<string, string>();
  if (isRecord(profile) === false) return parts;
  for (const [key, value] of Object.entries(profile)) {
    const isNested = (key === 'blocks' || key === 'person') && isRecord(value);
    if (isNested === false) {
      parts.set(key, JSON.stringify(value));
      continue;
    }
    for (const [inner, part] of Object.entries(value))
      parts.set(`${key}.${inner}`, JSON.stringify(part));
  }
  return parts;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && Array.isArray(value) === false;

// Every part, uncapped as before, so `more` counts nothing.
function changesOf(before: unknown, after: unknown) {
  const old = partsOf(before);
  const fresh = partsOf(after);
  const sorted = (keys: string[]) => keys.sort();
  return {
    added: sorted([...fresh.keys()].filter(key => old.has(key) === false)),
    changed: sorted(
      [...fresh.keys()].filter(key => old.has(key) && old.get(key) !== fresh.get(key)),
    ),
    removed: sorted([...old.keys()].filter(key => fresh.has(key) === false)),
    more: 0,
  };
}
