/**
 * The input and the answer of `oriko show` on adx: the outline of one CV, or one of its blocks.
 *
 * Input: the schema of the command's own field, `--block`.
 * Output: the outline without `--block`, the one block with it, so every field is optional.
 *
 * @example export const show = read({ description, input: Input, output: Output, run });
 */
import { z } from 'zod';
import { KINDS } from '../core/cv.limits.ts';
import { Block, Id, Page, Text } from '../core/cv.schema.ts';

// What a caller needs to pick a block: never its whole text.
const Outline = z.object({
  id: Id.describe('the id of the block'),
  kind: z.enum(KINDS).describe('its kind'),
  column: z.enum(['left', 'right']).describe('the column it stands in'),
  section: Text.describe('the section it stands in'),
  title: Text.optional().describe('its title'),
  page: Page.optional().describe('the earliest page it may start on'),
  hidden: z.boolean().optional().describe('whether it is hidden'),
  items: z.number().describe('how many bullets or items the block holds'),
});

export const Input = z.object({
  block: Id.optional().describe('the id of one block to show in full'),
});

export const Output = z.object({
  cv: z.string().optional().describe('the name of the CV, without --block'),
  pages: Page.optional().describe('the pages the CV may fill, without --block'),
  blocks: z.array(Outline).optional().describe('the outline, without --block'),
  block: Block.optional().describe('the one block, with --block'),
});
