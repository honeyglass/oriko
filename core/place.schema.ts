/**
 * The schema of the page plan: which block lands on which page, in which column.
 *
 * Plan, Column, Placed, Heading: the plan and its parts, as a schema `oriko plan` answers and
 * as the types the renderers read.
 *
 * @example export const plan = read({ description, example: {}, output: Plan, run });
 */
import { z } from 'zod';

const Heading = z.object({
  text: z.string().describe('the title of the section'),
  before: z.number().describe('the space above it in DXA'),
  after: z.number().describe('the space below it in DXA'),
});
const Placed = z.object({
  id: z.string().describe('the id of the block'),
  height: z.number().describe('its height in pt, its heading included'),
  heading: Heading.nullable().describe('the section heading above it, if it starts one'),
});
const Column = z.object({
  used: z.number().describe('the pt the blocks take'),
  free: z.number().describe('the pt left on the page'),
  blocks: z.array(Placed).describe('the blocks of the column, from the top'),
});
export const Plan = z.object({
  pages: z.array(z.object({ left: Column, right: Column })).describe('one entry per page'),
});

/** A section heading above a block, with its spacing in DXA. */
export type Heading = z.output<typeof Heading>;
/** A block on a page; the height includes the heading, in pt. */
export type Placed = z.output<typeof Placed>;
export type Column = z.output<typeof Column>;
export type Plan = z.output<typeof Plan>;
