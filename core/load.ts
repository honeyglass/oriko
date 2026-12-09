/**
 * The CV and the profile a command on adx names, found, read and checked.
 *
 * Checked, checked: the checked CV, with the named profile applied, and the two files as read.
 * At, atFields, atHome, cvField: where the refusals of the two files stand, and the field that
 * names the CV.
 * noStoredCv, chosenName, cvName: the issue of a data directory without a CV, and the CV a call
 * works on, with a profile or without one.
 * parseStored, storedCv: a stored CV or profile checked against its schema, and the CV a call
 * names.
 * shownCv: the CV `--cv` or a profile names, past its schema, with the profile not applied, and
 * the field that names it.
 * cvOf, profileCvOf, storedJson: the CV a profile names in its field cv, the CV a stored profile
 * names, and a stored file as it holds it.
 *
 * Both files are read through the root `home`, which keeps them inside the data directory, with the
 * byte limit of the JSON input. adx refuses a file that is too large or holds no JSON, at the
 * field of the call that names it, so the caller sees which value to change.
 *
 * @example const loaded = await checked(cv, profile, atFields);
 */
import { $try, shown } from '@honeyglass/utils/ts';
import { Refused } from './adx.ts';
import type { File, Root } from './adx.ts';
import { checkCv } from './check.ts';
import { Profile } from './cv.schema.ts';
import type { Master } from './cv.schema.ts';
import { FILE_LIMITS } from './limits.ts';
import { cvFile, cvNames, home, profileFile } from './home.ts';
import { schemaIssues } from './issues.schema.ts';
import {
  FILE,
  SCHEMAS,
  below,
  cvMismatch,
  cvRequired,
  noCv,
  placedEach,
  unknownCv,
} from './issues.ts';
import type { Issues, Stored } from './issues.ts';
import { AnyJson } from './load.schema.ts';
import { fileOf } from './place.ts';

/** The checked CV, the CV and the profile as their files hold them, and where the CV stands. */
export type Checked = { master: Master; cv: unknown; profile: unknown; cvAt: Stored | Root };

/**
 * Where a refusal of a stored file stands, so the caller sees which value to change: at the field
 * of the call that names the file, or at the data directory in a list that no field asks for.
 */
export type At = <F extends Stored>(field: F) => F | Root;
export const atFields: At = field => field;
export const atHome: At = () => home;

/**
 * A CV the call names with `--cv`, or the only one, stands at `cv`; one only the profile names
 * stands at `profile`, the field that named it, since another profile changes that CV and another
 * `--cv` does not.
 *
 * @param explicit - the name `--cv` gives
 * @param fromProfile - the CV the profile names, or nothing
 * @returns the field that names the CV
 */
export const cvField = (explicit: string | undefined, fromProfile: string | undefined): Stored =>
  explicit === undefined && fromProfile !== undefined ? 'profile' : 'cv';

/**
 * An issue inside a stored file stands below the field of the call that names the file, at the
 * wrong part, so the caller need not search the file: the unknown block of the profile `broken`
 * stands at `profile.blocks.nobody`.
 *
 * @param cv - the name `--cv` gives, which adx found among the stored CVs
 * @param profile - the name `--profile` gives, which adx found among the stored profiles
 * @param at - where a refusal of each file stands
 * @returns the checked CV; NO_CV, CV_REQUIRED, CV_MISMATCH, UNKNOWN_CV, or what the check finds
 */
export async function checked(
  cv: string | undefined,
  profile: string | undefined,
  at: At,
): Promise<Checked | Issues<Stored>> {
  const names = await cvNames();
  if (names.length === 0) return [noStoredCv()];
  const applied =
    profile === undefined ? undefined : await storedJson(profileFile(profile, at('profile')));
  const fromProfile = cvOf(applied);
  const name = chosenName(names, cv, fromProfile);
  if (typeof name !== 'string') return name;
  const cvAt = at(cvField(cv, fromProfile));
  const master = await storedJson(cvFile(name, cvAt));
  const result = checkCv(master, applied);
  if (Array.isArray(result) === false)
    return { master: result, cv: master, profile: applied, cvAt };
  const file = fileOf(master, applied);
  return placedEach(result, found => below(file(found), found));
}

/** A stored CV or profile as its file holds it, read with the byte limit of the JSON input. */
export const storedJson = (file: File) => file.json(FILE_LIMITS.inputBytes, AnyJson);

/**
 * A stored file that a command changes is checked against its schema first, so a broken file is
 * never written back.
 *
 * @param field - the field of the call that names the file: `cv` or `profile`
 * @param file - the stored CV or profile
 * @returns the file's value, past its schema; INVALID_INPUT below the field, with the command of
 *   its schema
 */
export async function parseStored(field: 'cv', file: File): Promise<Master | Issues<'cv'>>;
export async function parseStored(
  field: 'profile',
  file: File,
): Promise<Profile | Issues<'profile'>>;
export async function parseStored(
  field: Stored,
  file: File,
): Promise<Master | Profile | Issues<Stored>>;
export async function parseStored(field: Stored, file: File) {
  const parsed = SCHEMAS[field].safeParse(await storedJson(file));
  if (parsed.success) return parsed.data;
  return placedEach(schemaIssues(parsed.error, [FILE]), found => below(field, found));
}

/** The CV a profile names; checkCv() reports a profile that fails its schema, so this one only reads. */
export const cvOf = (profile: unknown) => {
  const parsed = Profile.safeParse(profile);
  return parsed.success ? parsed.data.cv : undefined;
};

/**
 * The CV a command changes, or checks a profile against, read and past its schema.
 *
 * @param cv - the name `--cv` or the profile gives, which adx found among the stored CVs
 * @returns its name and its value; NO_CV, CV_REQUIRED, or INVALID_INPUT below `cv`
 */
export async function storedCv(
  cv: string | undefined,
): Promise<{ name: string; master: Master } | Issues<'cv'>> {
  const names = await cvNames();
  if (names.length === 0) return [noStoredCv()];
  const name = cvName(names, cv);
  if (typeof name !== 'string') return name;
  const master = await parseStored('cv', cvFile(name, 'cv'));
  return Array.isArray(master) ? master : { name, master };
}

/**
 * The CV a command shows or an edit changes, read and past its schema. A profile only names the
 * CV here and is not applied, so a profile that holds no JSON names none, as before.
 *
 * @param cv - the name `--cv` gives, which adx found among the stored CVs
 * @param profile - the name `--profile` gives, which adx found among the stored profiles
 * @returns its name, its value and the field that names it; NO_CV, CV_REQUIRED, CV_MISMATCH,
 *   UNKNOWN_CV, or INVALID_INPUT below `cv`
 */
export async function shownCv(
  cv: string | undefined,
  profile: string | undefined,
): Promise<{ name: string; master: Master; cvAt: Stored } | Issues<Stored>> {
  const names = await cvNames();
  if (names.length === 0) return [noStoredCv()];
  const fromProfile = await profileCvOf(profile, 'profile');
  const name = chosenName(names, cv, fromProfile);
  if (typeof name !== 'string') return name;
  const cvAt = cvField(cv, fromProfile);
  const master = await parseStored('cv', cvFile(name, cvAt));
  return Array.isArray(master) ? master : { name, master, cvAt };
}

/**
 * The CV a stored profile names in its field cv.
 *
 * A refusal of adx for the read of the profile, such as no JSON, names no CV.
 *
 * @param profile - the name of a stored profile, or nothing
 * @param at - where a refusal of the profile's file stands
 * @returns the CV the stored profile names, or nothing
 */
export async function profileCvOf(profile: string | undefined, at: 'profile' | Root) {
  if (profile === undefined) return undefined;
  const read = storedJson(profileFile(profile, at));
  return cvOf(await $try(read, { or: undefined, expected: error => error instanceof Refused }));
}

/** NO_CV, at the data directory, which no field names; adx adds its place to the message. */
export const noStoredCv = () => noCv.at(home, 'The data directory holds no CV');

/**
 * adx found --cv in the list already, so only the name a profile holds can be unknown.
 *
 * @param names - the stored CVs, at least one
 * @param explicit - the name `--cv` gives
 * @param fromProfile - the CV the profile names, or nothing
 * @returns --cv, the CV of the profile, or the only CV; CV_MISMATCH, CV_REQUIRED or UNKNOWN_CV
 */
export function chosenName(
  names: string[],
  explicit: string | undefined,
  fromProfile: string | undefined,
): string | Issues<Stored> {
  const isMismatch =
    explicit !== undefined && fromProfile !== undefined && explicit !== fromProfile;
  if (isMismatch) {
    const message = `--cv names ${shown(explicit)}, but the profile belongs to ${shown(fromProfile)}`;
    return [cvMismatch.at('cv', message)];
  }
  if (fromProfile === undefined) return cvName(names, explicit);
  if (names.includes(fromProfile)) return fromProfile;
  const message = `The profile names the CV ${shown(fromProfile)}, which the data directory does not hold`;
  return [unknownCv.at(['profile', 'cv'], message)];
}

/**
 * The CV a call without a profile works on.
 *
 * @param names - the stored CVs, at least one
 * @param explicit - the name `--cv` gives, which adx found in the list already
 * @returns --cv, or the only CV; CV_REQUIRED
 */
export function cvName(names: string[], explicit: string | undefined): string | Issues<'cv'> {
  const name = explicit ?? (names.length === 1 ? names[0] : undefined);
  if (name === undefined)
    return [cvRequired.at('cv', 'The data directory holds several CVs and the call names none')];
  return name;
}
