/**
 * The input of `oriko profile set` on adx: the name of the profile and its fields, in one object.
 *
 * Input: the schema of the command's own fields, `--profile` and every field of a profile.
 *
 * @example export const set = effect({ description, global: false, input: Input, plan });
 */
import { z } from 'zod';
import { Id, Profile } from '../core/cv.schema.ts';

export const Input = z.object({
  profile: Id.describe('the name of the profile'),
  ...Profile.shape,
});
