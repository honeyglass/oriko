/**
 * The input and the answer of `oriko profile show` on adx: one stored profile, and its posting.
 *
 * Input: the schema of the command's own field, `--profile`.
 * Output: the name, the stored profile and the posting read for it, each null when missing.
 *
 * @example export const show = read({ description, input: Input, output: Output, run });
 */
import { z } from 'zod';
import { multiline } from '../core/adx.ts';
import { Id, Profile } from '../core/cv.schema.ts';

export const Input = z.object({ profile: Id.describe('the name of the profile') });

export const Output = z.object({
  name: Id.describe('the name of the profile'),
  profile: Profile.nullable().describe('the stored profile, or null'),
  posting: multiline().nullable().describe('the posting read for it, as Markdown, or null'),
});
