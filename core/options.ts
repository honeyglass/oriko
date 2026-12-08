/**
 * The fields `--cv` and `--profile` on adx, the global input of oriko, with the one text each has.
 *
 * options: the global input, which the tool takes as its `global`.
 * read, list, effect: the three kinds of command, with `cv` and `profile` typed into every handler.
 * cv, profile: the field schemas of the global input; the command `oriko read`, which says
 * `global: false`, takes `cv` as its own.
 *
 * Both take any name, as a stored file may have it: the source of each field holds the names
 * that exist, and adx refuses every other value before a command runs.
 *
 * @example export const plan = read({ description: 'places every block on the pages', run });
 */
import { global } from '@honeyglass/adx';
import { z } from 'zod';
import * as lists from './sources.ts';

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

export const options = global({
  input: z.object({ cv, profile }),
  example: {},
  values: { cv: lists.cv, profile: lists.profile },
});

export const { read, list, effect } = options;
