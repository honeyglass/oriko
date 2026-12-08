/**
 * The schema of `--cv` and `--profile`, the global input of oriko, with the one text each has.
 *
 * Input: the global input, which options.ts hands to adx's global().
 * cv, profile: the field schemas of the global input; the command `oriko read`, which says
 * `global: false`, takes `cv` as its own.
 *
 * Both take any name, as a stored file may have it: the source of each field holds the names
 * that exist, and adx refuses every other value before a command runs.
 *
 * @example export const options = global({ input: Input, example: {}, values });
 */
import { z } from 'zod';

export const cv = z
  .string()
  .optional()
  .describe(
    'the name of one CV; may be left out when the data directory holds one CV or the profile names it',
  );
export const profile = z
  .string()
  .optional()
  .describe('the name of one profile; it names its CV in its field cv');

export const Input = z.object({ cv, profile });
