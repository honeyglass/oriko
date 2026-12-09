/**
 * The input of `oriko photo set` on adx: the picture that becomes the photo.
 *
 * Input: the schema of the command's own field, `--file`.
 *
 * @example export const set = effect({ description, input: Input, example, plan });
 */
import { z } from 'zod';
import { FILE_LIMITS, files, here, inFile } from '#core';

export const Input = z.object({
  file: inFile([here, files], { label: 'photo' }).describe(
    `the picture, a PNG or JPEG file of at most ${FILE_LIMITS.photoBytes} bytes: a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default`,
  ),
});
