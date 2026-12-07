/**
 * The lists of values the fields `--cv`, `--profile` and `--block` take, read from the data
 * directory.
 *
 * cvValues, profileValues: the stored CVs and the stored profiles, by name.
 * blockValues: the blocks of the CV a call names, as its file holds them.
 *
 * adx lists them for an option given without a value, and refuses a value outside them.
 *
 * @example values: { cv: cvValues, profile: profileValues, block: blockValues }
 */
import type { Source } from '@honeyglass/adx';
import { cvNames, profileNames } from './home.ts';
import { shownCv } from './load.ts';

export const cvValues = async () => (await cvNames()).map(value => ({ value }));

export const profileValues = async () => (await profileNames()).map(value => ({ value }));

/**
 * Every block of the stored CV, hidden ones too, with no profile applied, so the hint of an
 * unknown block lists the ids a profile or an edit may name. What keeps the CV from being read,
 * such as NO_CV or CV_REQUIRED, refuses the call, with the action of its first issue, since a list
 * without the CV would name no id that holds.
 *
 * @param input - the fields `--cv` and `--profile` of the call, as far as adx found them
 * @returns one value per block, its id with its kind, section and title, or the refusal
 */
export const blockValues: Source<{ cv: string; profile: string }> = async (
  { cv, profile },
  { refuse },
) => {
  const shown = await shownCv(cv, profile);
  if (Array.isArray(shown)) return refuse(...shown);
  return shown.master.blocks.map(block => ({
    value: block.id,
    description: `${block.kind} in ${block.section}${block.title === undefined ? '' : `: ${block.title}`}`,
  }));
};
