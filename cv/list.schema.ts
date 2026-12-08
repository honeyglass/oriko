/**
 * The item of `oriko cvs` on adx: one CV of the data directory, and whether it fits its pages.
 *
 * Listed: the schema of one item of the list, keyed by its name.
 *
 * @example export const cvs = list({ description, item: Listed, key: 'name', fields, run });
 */
import { z } from 'zod';
import { Language } from '../core/cv.schema.ts';

export const Listed = z.object({
  name: z.string().describe('the name of the CV'),
  language: Language.optional().describe('its language, such as en'),
  person: z.string().optional().describe('the first and the last name'),
  fits: z.boolean().describe('whether it fits its pages'),
  pages: z.number().optional().describe('the pages it fills, when it fits'),
  issues: z.array(z.string()).optional().describe('the codes of what keeps it from fitting'),
});
