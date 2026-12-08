/**
 * The command `oriko show` on adx: the outline of one CV, or one of its blocks in full.
 *
 * show: the command, which the tool lists under the word show.
 *
 * One command with two answers, as before: the outline without `--block`, the one block with it,
 * so every field of its output is optional. The CV is read through the root `home` and checked
 * against its schema; a profile only names the CV. `--block` has a source, so adx refuses an id
 * the CV lacks before the command runs.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['show', '--cv', 'jane', '--block', 'awards']);
 */
import { shown } from '@honeyglass/utils/ts';
import type { Step } from '../core/adx.ts';
import { COLUMN } from '../core/cv.limits.ts';
import type { Block } from '../core/cv.schema.ts';
import { unknownBlock } from '../core/issues.ts';
import { shownCv } from '../core/load.ts';
import { read } from '../core/options.ts';
import * as lists from '../core/sources.ts';
import { Input, Output } from './show.schema.ts';

export const show = read({
  description: 'outlines a CV, or shows one block in full',
  input: Input,
  values: { block: lists.block },
  output: Output,
  run: async ({ cv, profile, block }, { refuse }) => {
    const chosen = await shownCv(cv, profile);
    if (Array.isArray(chosen)) return refuse(...chosen);
    const { blocks, pages } = chosen.master;
    if (block === undefined) return { cv: chosen.name, pages, blocks: blocks.map(outline) };
    // adx found the id among the blocks before; only a change of the file since then misses it.
    const found = blocks.find(candidate => candidate.id === block);
    if (found === undefined)
      return refuse(unknownBlock.at('block', `No block has the id ${shown(block)}`));
    return { block: found };
  },
  // The step names this command itself, so the function says its type (adx guide, "Known limits").
  next: (out): Step[] => (out.block === undefined ? [show.step().requires('block')] : []),
});

const outline = (block: Block) => ({
  id: block.id,
  kind: block.kind,
  column: COLUMN[block.kind],
  section: block.section,
  title: block.title,
  page: block.page,
  hidden: block.hidden,
  items: block.kind === 'job' ? block.bullets.length : block.items.length,
});
