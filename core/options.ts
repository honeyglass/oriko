/**
 * The fields `--cv` and `--profile` on adx, the global input of oriko, with the source of each.
 *
 * options: the global input, which the tool takes as its `global`.
 * read, list, effect: the three kinds of command, with `cv` and `profile` typed into every handler.
 *
 * The schema of both fields, with the one text each has, stands in options.schema.ts.
 *
 * @example export const plan = read({ description: 'places every block on the pages', run });
 */
import { global } from './adx.ts';
import { Input } from './options.schema.ts';
import * as lists from './sources.ts';

export const options = global({
  input: Input,
  example: {},
  values: { cv: lists.cv, profile: lists.profile },
});

export const { read, list, effect } = options;
