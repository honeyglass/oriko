/**
 * The codes core raises on adx, and an issue of oriko's pure code placed at a field of the call.
 *
 * Issues, hasIssues: at least one issue at a field of the call, and whether a list holds one.
 * noCv, cvRequired, unknownCv, cvMismatch: what the data directory does not hold for a call.
 * oversized: an input past the byte limit.
 * duplicateId, unknownBlock, untitledNotAlone, itemNotInMaster, levelRaised, factChanged, jobMoved,
 * roleTooLong, blockTooTall, pageOverflow: what the check finds, and what does not fit the pages.
 * Stored, SCHEMAS: the field that names a stored file, and the schema of each.
 * FILE, Found, within: where the pure code raises an issue, such an issue, and its place there.
 * placedIn, below, placedEach: a found issue at a place of the call, below the field of its file,
 * and every one as the caller places it.
 * schemaIssues: the issues of a failed schema, raised as INVALID_INPUT through adx's check.
 *
 * The check and the page plan know no field of the call, so they raise at FILE, and the caller,
 * which knows that field, places each issue. The place decides the schema an INVALID_INPUT issue
 * names.
 *
 * @example return placedEach(found, one => below(file(one), one));
 */
import { atField, check, code, issueAnswer } from '@honeyglass/adx';
import type { Issue } from '@honeyglass/adx';
import { RefusalError } from '@honeyglass/utils/ts';
import { z } from 'zod';
import { Block, Master, Profile } from './cv.schema.ts';
import { FILE_LIMITS } from './files.limits.ts';

export type Issues<F extends string> = [Issue<F>, ...Issue<F>[]];

/** A place of the call: a field, then a key or an index per level below it. */
type Path<F extends string> = readonly [F, ...(string | number)[]];

export const hasIssues = <F extends string>(issues: Issue<F>[]): issues is Issues<F> =>
  issues.length > 0;

// What the data directory does not hold.
export const noCv = code(
  'NO_CV',
  'fix',
  'Check --home, or create a CV with the command and the fields it needs',
);
export const cvRequired = code(
  'CV_REQUIRED',
  'fix',
  'Run the command, then pass --cv with one of the CV names it lists',
);
export const unknownCv = code(
  'UNKNOWN_CV',
  'fix',
  'Run the command and set the field cv of the profile to one of the CV names it lists',
);
export const cvMismatch = code(
  'CV_MISMATCH',
  'fix',
  'Leave out --cv, or change the field cv of the profile',
);

// The input of a command past the byte limit of a stored file; adx owns INPUT_TOO_LARGE.
const jsonTooLarge = code(
  'JSON_TOO_LARGE',
  'fix',
  `Send at most ${FILE_LIMITS.inputBytes} bytes; a CV is a few thousand`,
);

/**
 * adx reads the input and hands over its value, so the limit counts the value as compact JSON:
 * an input past it is past it in any form the call gave.
 *
 * @param input - the input of a command, past its schema
 * @returns JSON_TOO_LARGE, with no path, when the input is larger than a stored file may be
 */
export const oversized = (input: object) =>
  Buffer.byteLength(JSON.stringify(input)) > FILE_LIMITS.inputBytes
    ? [jsonTooLarge.issue(`The input holds more than ${FILE_LIMITS.inputBytes} bytes of JSON`)]
    : [];

// What the check of a CV and of its profile finds.
export const duplicateId = code('DUPLICATE_ID', 'fix', 'Give every block its own id');
export const unknownBlock = code(
  'UNKNOWN_BLOCK',
  'fix',
  'Run the command and use one of the block ids it lists',
);
export const untitledNotAlone = code(
  'UNTITLED_NOT_ALONE',
  'fix',
  'Give the block a title, or make it the only block of its section',
);
export const itemNotInMaster = code(
  'ITEM_NOT_IN_MASTER',
  'fix',
  'Keep only items of the master, or add the item to the master first',
);
export const levelRaised = code(
  'LEVEL_RAISED',
  'fix',
  'Keep the level of the master, or a lower one',
);
export const factChanged = code(
  'FACT_CHANGED',
  'fix',
  'Leave the field out of the profile, so the job keeps the value of the master',
);
export const jobMoved = code(
  'JOB_MOVED',
  'fix',
  'Take the job out of order, and hide an old or unrelated job instead of moving it',
);

// What does not fit the pages.
export const roleTooLong = code(
  'ROLE_TOO_LONG',
  'fix',
  'Shorten the role, in the master or with "person.role" in the profile',
);
export const blockTooTall = code(
  'BLOCK_TOO_TALL',
  'fix',
  'Shorten the block, for example by removing items',
);
export const pageOverflow = code(
  'PAGE_OVERFLOW',
  'fix',
  'Hide or shorten blocks of that column, remove a page pin, or raise "pages"',
);

/** The field of the call that names a stored file: `cv` for the CV, `profile` for the profile. */
export type Stored = 'cv' | 'profile';

/** The schema of each stored file, by the field that names it; the values the tool lists. */
export const SCHEMAS = { cv: Master, profile: Profile };

/**
 * Where the check and the page plan raise an issue: in a stored file, before a field names it.
 *
 * A name with a space is no option, so no command has such a field, and an issue left there
 * compiles in no refusal.
 */
export const FILE = 'stored file';

/** An issue of the check or of the page plan, at FILE and its place inside the file. */
export type Found = Issue<typeof FILE>;

/**
 * @param found - an issue the pure code raised, or its code and path alone
 * @returns its place inside the file, such as `['blocks', 'nobody']`; none for the file itself
 */
export const within = (found: Pick<Found, 'path'>) => found.path?.slice(1) ?? [];

/**
 * The command of an INVALID_INPUT issue names the schema its value lies in, and only the place
 * shows it: a profile takes its patches as values of any form, so `blocks.<id>` of a profile lies
 * in a block, which the check holds the patch against; anything else in the schema of its file.
 *
 * @param file - the stored file the issue lies in
 * @param path - where the issue stands in the call
 * @param found - an issue of the check or of the page plan
 * @returns the issue with the same code and message at that path
 */
export function placedIn<F extends string>(file: Stored, path: Path<F>, found: Found): Issue<F> {
  if (found.code !== 'INVALID_INPUT') return atField(found, path);
  return schemaIssue(path, issueAnswer(found).message, schemaAt(file, within(found)));
}

const schemaAt = (file: Stored, [first, id]: (string | number)[]) =>
  file === 'profile' && first === 'blocks' && id !== undefined ? Block : SCHEMAS[file];

/**
 * The path of a stored file starts with the field of the call that names the file and goes on to
 * the wrong part, so the caller need not search the file: `blocks.nobody` of the profile is
 * `profile.blocks.nobody`.
 *
 * @param file - the stored file the issue lies in, and the field of the call that names it
 * @param found - an issue of the check or of the page plan
 * @returns the issue with the same code, message and place, below that field
 */
export const below = <F extends Stored>(file: F, found: Found): Issue<F> =>
  placedIn(file, [file, ...within(found)], found);

/**
 * @param found - the issues of the check or of the page plan, at least one
 * @param place - the issue of the call for one of them
 * @returns the placed issues, as many
 */
export function placedEach<F extends string>(
  [first, ...rest]: Issues<typeof FILE>,
  place: (found: Found) => Issue<F>,
): Issues<F> {
  return [place(first), ...rest.map(found => place(found))];
}

/**
 * adx owns INVALID_INPUT, so only its check() raises it: with a part that always fails with the
 * message. The issue stands in a stored file, whose place gives it its schema (placedIn).
 *
 * @param error - the error of a failed safeParse
 * @param at - where the checked value stands in its file
 * @returns one INVALID_INPUT issue per issue of the schema, each at its place below FILE
 * @throws a bug refusal for an error that names no issue
 */
export function schemaIssues(error: z.ZodError, at: string[]): Issues<typeof FILE> {
  const [first, ...rest] = error.issues.map(found =>
    schemaIssue([FILE, ...at, ...found.path.map(String)] as const, found.message, z.never()),
  );
  if (first === undefined) throw notRaised('a failed schema names no issue');
  return [first, ...rest];
}

function schemaIssue<F extends string>(path: Path<F>, message: string, as: z.ZodType): Issue<F> {
  const { issues } = check(z.never(message), undefined, path, { as });
  const [issue] = issues ?? [];
  if (issue !== undefined) return issue;
  throw notRaised('the check of adx passed a part that always fails');
}

const notRaised = (reason: string) =>
  new RefusalError({
    kind: 'bug',
    step: 'schemaIssues',
    reason,
    next: 'stop and tell the person; the maintainer of oriko fixes core/issues.ts',
    state: 'Nothing was written.',
  });
