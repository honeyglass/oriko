/**
 * The plan every edit command shares: one edit applied to the stored CV, then staged on adx.
 *
 * saved: what the edit stages, and whether the CV still fits its pages, with the profile when
 * `--profile` names one, or every issue.
 *
 * The CV is the one `--cv` or the profile names, as for plan. It is read through the root `home`,
 * with the byte limit of the JSON input, and checked against its schema before the edit, so a
 * broken CV is never written. An edit exists to change the CV file, so it updates it with
 * files.update and takes no --replace, which every edit would need and which would then guard
 * nothing.
 *
 * @example const done = await saved(cv, profile, files, master => apply(master, 'block add', edit));
 */
import type { FileWriter, Written } from '@honeyglass/adx';
import type { Master } from '../core/cv.schema.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { cvFile, profileFile } from '../core/home.ts';
import type { Issues, Stored } from '../core/issues.ts';
import { shownCv, storedJson } from '../core/load.ts';
import { fit } from '../core/place.ts';
import type { Fit } from '../core/place.ts';

/**
 * @param cv - the name `--cv` gives, which adx found among the stored CVs
 * @param profile - the name `--profile` gives, which adx found among the stored profiles
 * @param files - the files of the plan
 * @param edit - the edit, which answers the changed CV or its issues
 * @returns the staged CV file and whether the CV still fits its pages, with the profile; NO_CV,
 *   CV_REQUIRED, CV_MISMATCH, UNKNOWN_CV, INVALID_INPUT below `cv`, or the issues of the edit
 * @throws adx's refusal of the profile's file at `profile`, such as STORED_INVALID, as for plan
 */
export async function saved<F extends string>(
  cv: string | undefined,
  profile: string | undefined,
  files: FileWriter,
  edit: (master: Master) => Master | Issues<F>,
): Promise<(Written & Fit) | Issues<F | Stored>> {
  const stored = await shownCv(cv, profile);
  if (Array.isArray(stored)) return stored;
  const applied =
    profile === undefined ? undefined : await storedJson(profileFile(profile, 'profile'));
  const edited = edit(stored.master);
  if (Array.isArray(edited)) return edited;
  const text = `${JSON.stringify(edited, null, 2)}\n`;
  // A refusal of the write stands at the field of the call that named the CV, as one of the read.
  const written = await files.update(
    cvFile(stored.name, stored.cvAt),
    FILE_LIMITS.inputBytes,
    () => text,
  );
  // An edit may make the CV too long, or leave the profile with a block the CV no longer has.
  // The edit still stands; the answer says so, with the profile applied as plan applies it.
  return { ...written, ...fit(edited, applied) };
}
