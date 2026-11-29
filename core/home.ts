/**
 * The two folders oriko may use on adx, and the files a command finds in them.
 *
 * home, work: the data folder `~/.oriko`, and the working directory of the call.
 * cvFile, profileFile, postingFile: the file of one CV, of one profile and of its posting.
 * cvNames, profileNames: the CVs and the profiles of the data folder, by name.
 *
 * `--home` and the variable ORIKO_HOME move the data folder; adx keeps every path inside it and
 * follows no link in it. A missing default folder holds no CV and no profile.
 *
 * A refusal of a file stands at `at` (adx decision 93): the field of the call that names it, or
 * the data folder in a list that no field asks for. A CV only a profile names stands at
 * `profile`. A list read for its names alone reads no entry, so its refusals stand at the data
 * folder.
 *
 * @example const names = await cvNames();
 */
import { cwd, envDir, root } from '@honeyglass/adx';
import type { Root } from '@honeyglass/adx';
import type { Stored } from './issues.ts';

export const home = root('home', envDir('ORIKO_HOME'), {
  does: 'holds the CVs, profiles and photos',
});
export const work = root('work', cwd, { does: 'takes the documents build writes' });

export const cvFile = (name: string, at: Stored | Root) =>
  home.file(`cvs/${name}.json`, { at, as: 'CV' });
export const profileFile = (name: string, at: 'profile' | Root) =>
  home.file(`profiles/${name}.json`, { at, as: 'profile' });
export const postingFile = (name: string) =>
  home.file(`profiles/${name}.posting.md`, { at: 'profile', as: 'posting' });

export const cvNames = async () =>
  (await home.list('cvs', '.json', { at: home, as: 'CV' })).map(file => file.stem);
export const profileNames = async () =>
  (await home.list('profiles', '.json', { at: home, as: 'profile' })).map(file => file.stem);
