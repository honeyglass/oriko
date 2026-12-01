/**
 * The commands that help with a refusal on adx and lie in another folder than its code.
 *
 * hints: the command of every issue of NO_CV, UNKNOWN_CV and UNKNOWN_BLOCK, with hint().
 *
 * The three codes lie in core/, which imports no feature, and every feature raises them, while
 * their commands init, cvs and show lie in cv/, so they meet where the tool is put together, and
 * the import rule holds with no exception.
 *
 * @example tool({ ..., hints });
 */
import { hint } from '@honeyglass/adx';
import { noCv, unknownBlock, unknownCv } from '../core/issues.ts';
import { init } from '../cv/init.ts';
import { cvs } from '../cv/list.ts';
import { show } from '../cv/show.ts';

export const hints = [
  // Without a CV, the first thing to do is to create one.
  hint(noCv, () => init.step()),
  // The list names the CVs a profile may belong to.
  hint(unknownCv, () => cvs.step()),
  // The ids of the CV the refused call worked on. adx checks the carried values together as one
  // call of show and leaves out a profile that is not stored yet, as in profile set with a new
  // name, or one of another CV, so the step names only a call that runs.
  hint(unknownBlock, () => show.step().carry('cv', 'profile').lists('block')),
];
