/**
 * The input of `oriko read` on adx: the documents to read, and the profile and CV they belong to.
 *
 * Input: the schema of the command's own fields, `--posting`, `--notes`, `--resume`, `--profile`
 * and `--cv`, each with the limits of what it reads.
 *
 * @example export const read = effect({ description, global: false, input: Input, plan });
 */
import { z } from 'zod';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { cv } from '../core/options.schema.ts';
import { READ_LIMITS } from './limits.ts';

// What each source may hold, so the schema names the limits before a call meets one.
const SOURCE_LIMITS = `at most ${FILE_LIMITS.readBytes} bytes, the text of a Word file at most ${READ_LIMITS.documentBytes} bytes, a download at most ${READ_LIMITS.redirects} redirects and ${READ_LIMITS.downloadTimeout / 1000} seconds a try`;

export const Input = z.object({
  posting: z
    .string()
    .optional()
    .describe(
      `the job posting: a PDF, Word, HTML or text file, or an https:// URL; a relative path starts at the working directory; needs --profile beside it; ${SOURCE_LIMITS}`,
    ),
  notes: z
    .array(z.string())
    .default([])
    .describe(
      `notes on the career, a file or an https:// URL, kept beside the CV; may repeat; ${SOURCE_LIMITS}`,
    ),
  resume: z
    .string()
    .optional()
    .describe(
      `an old CV, a file or an https:// URL: its text is answered and stored nowhere; ${SOURCE_LIMITS}`,
    ),
  // Beside --posting the name becomes a file, so check() holds it to an id there; for notes it
  // only picks a stored profile by its name, so any name a stored profile has passes.
  profile: z
    .string()
    .optional()
    .describe(
      'the profile the posting belongs to, stored or a new name in lower-case words joined by hyphens; for notes, the stored profile that names their CV',
    ),
  cv,
});
