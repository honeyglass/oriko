/**
 * The directories oriko may use on adx, and the files a command finds in them.
 *
 * home, work: the data directory `~/.oriko`, and the working directory of the call.
 * here, files: the files the person names, from the working directory or below `~`, read only.
 * assets: the icons, the fonts and the placeholder photo the package ships, read only.
 * cvFile, profileFile, postingFile: the file of one CV, of one profile and of its posting.
 * cvNames, profileNames: the CVs and the profiles of the data directory, by name.
 *
 * `--home` and the variable ORIKO_HOME move the data directory; adx keeps every path inside it and
 * follows no link in it. A missing default directory holds no CV and no profile. `--files` and
 * ORIKO_FILES move `files`; `assets` lies beside the code, so no call moves it.
 *
 * A refusal of a file stands at `at`, so the caller sees which value to change: the field of the
 * call that names it, or the data directory in a list that no field asks for. A CV only a profile
 * names stands at `profile`. A list read for its names alone reads no entry, so its refusals stand
 * at the data directory.
 *
 * @example const names = await cvNames();
 */
import { cwd, envDir, root } from './adx.ts';
import type { Root } from './adx.ts';
import type { Stored } from './issues.ts';

export const home = root('home', envDir('ORIKO_HOME'), {
  description: 'holds the CVs, profiles and photos',
});
export const work = root('work', cwd, { description: 'takes the documents build writes' });
export const here = root('here', cwd, {
  description: 'holds the files the person names from the working directory',
  readOnly: true,
});
export const files = root('files', envDir('ORIKO_FILES', '~'), {
  description: 'holds the files the person names, which oriko only reads',
  readOnly: true,
});
// The decoded path of a file URL is the directory on POSIX, and adx takes a fixed root only as a
// path that starts with '/'; so the place needs no name that only Node declares.
export const assets = root(
  'assets',
  decodeURIComponent(new URL('../assets', import.meta.url).pathname),
  {
    description: 'holds the icons, the fonts and the placeholder photo oriko ships',
    readOnly: true,
  },
);

export const cvFile = (name: string, at: Stored | Root) =>
  home.file(`cvs/${name}.json`, { at, label: 'CV' });
export const profileFile = (name: string, at: 'profile' | Root) =>
  home.file(`profiles/${name}.json`, { at, label: 'profile' });
export const postingFile = (name: string) =>
  home.file(`profiles/${name}.posting.md`, { at: 'profile', label: 'posting' });

export const cvNames = async () =>
  (await home.list('cvs', '.json', { at: home, label: 'CV' })).map(file => file.stem);
export const profileNames = async () =>
  (await home.list('profiles', '.json', { at: home, label: 'profile' })).map(file => file.stem);
