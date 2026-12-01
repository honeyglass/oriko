/**
 * The lists of values the fields `--cv`, `--profile` and `--block` take, read from the data folder.
 *
 * cvChoices, profileChoices: the stored CVs and the stored profiles, by name.
 * blockChoices: the blocks of the CV a call names, as its file holds them.
 *
 * adx lists them for an option given without a value, and refuses a value outside them.
 *
 * @example values: { cv: cvChoices, profile: profileChoices, block: blockChoices }
 */
import type { Source } from '@honeyglass/adx';
import { cvNames, profileNames } from './home.ts';
import { shownCv } from './load.ts';

export const cvChoices = async () => (await cvNames()).map(value => ({ value }));

export const profileChoices = async () => (await profileNames()).map(value => ({ value }));

/**
 * Every block of the stored CV, hidden ones too, with no profile applied, so the hint of an
 * unknown block lists the ids a profile or an edit may name. What keeps the CV from being read,
 * such as NO_CV or CV_REQUIRED, refuses the call, of the kind of its first issue, since a list
 * without the CV would name no id that holds.
 *
 * @param input - the fields `--cv` and `--profile` of the call, as far as adx found them
 * @returns one choice per block, its id with its kind, section and title, or the refusal
 */
export const blockChoices: Source<{ cv: string; profile: string }> = async (
  { cv, profile },
  { refuse },
) => {
  const shown = await shownCv(cv, profile);
  if (Array.isArray(shown)) return refuse(...shown);
  return shown.master.blocks.map(block => ({
    value: block.id,
    does: `${block.kind} in ${block.section}${block.title === undefined ? '' : `: ${block.title}`}`,
  }));
};
