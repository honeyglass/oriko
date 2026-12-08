/**
 * The input of `oriko photo set` on adx: the picture that becomes the photo.
 *
 * Input: the schema of the command's own field, `--file`.
 *
 * @example export const set = effect({ description, input: Input, example, plan });
 */
import { z } from 'zod';
import { inFile } from '../core/adx.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { here, files as named } from '../core/home.ts';

export const Input = z.object({
  file: inFile([here, named], { label: 'photo' }).describe(
    `the picture, a PNG or JPEG file of at most ${FILE_LIMITS.photoBytes} bytes: a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default`,
  ),
});
