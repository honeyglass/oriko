/**
 * The command `oriko photo set` on adx: any PNG or JPEG becomes the square PNG the CV uses.
 *
 * set: the command, which the tool lists under the words photo set.
 *
 * The picture is copied into the data directory, so the CV never depends on a file elsewhere. The
 * photo goes to `cvs/NAME.png`, or to `profiles/NAME.png` for a profile, and the CV or the profile
 * names it. adx writes nothing when the plan refuses; else it stages both files whole and renames
 * them one after the other, so a failed second rename leaves the photo moved, and the answer's state
 * names it. A photo is kept data that nothing builds again, so a stored one is replaced only with
 * --replace.
 *
 * adx reads the picture through the roots `here` and `files`, which only read: from the working
 * directory, or below the directory of --files, and never past the photo byte limit.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['photo', 'set', '--file', 'me.png'], { cwd });
 */
import { effect, inFile } from '@honeyglass/adx';
import type { File } from '@honeyglass/adx';
import { z } from 'zod';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { cvFile, cvNames, here, home, files as named, profileFile } from '../core/home.ts';
import type { Issues, Stored } from '../core/issues.ts';
import { chosenName, noStoredCv, storedParsed } from '../core/load.ts';
import { cv, profile } from '../core/options.ts';
import { cvValues, profileValues } from '../core/sources.ts';
import { squarePhoto } from './images.ts';

export const set = effect({
  description: 'stores the square photo of a CV, or of one profile',
  input: z.object({
    file: inFile([here, named], { label: 'photo' }).describe(
      `the picture, a PNG or JPEG file of at most ${FILE_LIMITS.photoBytes} bytes: a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default`,
    ),
    cv,
    profile,
  }),
  // A path of this machine would stand in the schema, so the example names a picture of the
  // working directory, for a profile without a photo of its own.
  example: { file: 'me.png', profile: 'acme' },
  values: { cv: cvValues, profile: profileValues },
  plan: async ({ file, cv, profile }, { files, refuse }) => {
    const owner = await ownerOf(cv, profile);
    if (Array.isArray(owner)) return refuse(...owner);
    const picture = squarePhoto(await file.bytes(FILE_LIMITS.photoBytes));
    if (Array.isArray(picture)) return refuse(...picture);
    return {
      photo: files.write(home.file(owner.photo, { at: owner.at, label: 'photo' }), picture),
      owner: await files.update(owner.file, FILE_LIMITS.inputBytes, () => owner.text),
    };
  },
});

/**
 * The file that names the photo, where the photo goes, the file's new text, and the field that
 * names the file, where a refusal of the photo stands, so the caller sees which value to change.
 */
type Owner = { file: File; photo: string; text: string; at: Stored };

/**
 * A profile has a photo of its own; without one, the CV of --cv or the only CV gets it.
 *
 * @param cv - the name `--cv` gives, which counts only without a profile
 * @param profile - the name `--profile` gives
 * @returns the owner; NO_CV, CV_REQUIRED, or INVALID_INPUT below the field of the stored file
 */
async function ownerOf(
  cv: string | undefined,
  profile: string | undefined,
): Promise<Owner | Issues<Stored>> {
  const names = await cvNames();
  if (names.length === 0) return [noStoredCv()];
  if (profile !== undefined)
    return withPhoto('profile', profileFile(profile, 'profile'), `profiles/${profile}.png`);
  const name = chosenName(names, cv, undefined);
  if (typeof name !== 'string') return name;
  return withPhoto('cv', cvFile(name, 'cv'), `cvs/${name}.png`);
}

/**
 * The stored file is checked against its schema before it changes, so a broken CV is never written.
 *
 * @param field - the field of the call that names the stored file
 * @param file - the stored CV or profile
 * @param photo - the place of the photo inside the data directory
 * @returns the owner with the file's text, its field person.photo set; INVALID_INPUT below the
 *   field
 */
async function withPhoto(
  field: Stored,
  file: File,
  photo: string,
): Promise<Owner | Issues<Stored>> {
  const stored = await storedParsed(field, file);
  if (Array.isArray(stored)) return stored;
  const content = { ...stored, person: { ...stored.person, photo } };
  return { file, photo, text: `${JSON.stringify(content, null, 2)}\n`, at: field };
}
