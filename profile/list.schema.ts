/**
 * The item of `oriko profiles` on adx: one profile of the data directory, and whether it builds.
 *
 * Listed: the schema of one item of the list, keyed by its name.
 *
 * @example export const profiles = list({ description, item: Listed, key: 'name', fields, run });
 */
import { z } from 'zod';

export const Listed = z.object({
  name: z.string().describe('the name of the profile'),
  cv: z.string().optional().describe('the CV it belongs to'),
  fits: z.boolean().describe('whether the CV fits its pages with it'),
  pages: z.number().optional().describe('the pages it fills, when it fits'),
  issues: z.array(z.string()).optional().describe('the codes of what keeps it from building'),
});
