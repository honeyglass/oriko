/**
 * The input of `oriko read` on adx: the documents to read, and the profile and CV they belong to.
 *
 * Input: the schema of the command's own fields, `--posting`, `--notes`, `--resume`, `--profile`
 * and `--cv`, each with the limits of what it reads.
 *
 * A source is a file in the working directory or below the directory of --files, or an https
 * address, which adx reads through the public remote web; the handler gets a File or a
 * RemoteFile, each with the path or the URL as the caller typed it.
 *
 * @example export const read = effect({ description, global: false, input: Input, plan });
 */
import { z } from 'zod';
import { inFile } from '../core/adx.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { files, here } from '../core/home.ts';
import { cv } from '../core/options.schema.ts';
import { READ_LIMITS } from './limits.ts';
import { web } from './sources.ts';

// Where a source file may lie, as for the picture of photo set.
const SOURCE_PATHS =
  'a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default';

// What each source may hold, so the schema names the limits before a call meets one.
const SOURCE_LIMITS = `at most ${FILE_LIMITS.readBytes} bytes, the text of a Word file at most ${READ_LIMITS.documentBytes} bytes, a download at most ${READ_LIMITS.redirects} redirects and ${READ_LIMITS.downloadTimeout / 1000} seconds a try`;

export const Input = z.object({
  posting: inFile([here, files], { label: 'posting', remote: web })
    .optional()
    .describe(
      `the job posting: a PDF, Word, HTML or text file, or an https:// URL; ${SOURCE_PATHS}; needs --profile beside it; ${SOURCE_LIMITS}`,
    ),
  notes: z
    .array(inFile([here, files], { label: 'note', remote: web }))
    .default([])
    .describe(
      `notes on the career, a file or an https:// URL, kept beside the CV; may repeat; ${SOURCE_PATHS}; ${SOURCE_LIMITS}`,
    ),
  resume: inFile([here, files], { label: 'old CV', remote: web })
    .optional()
    .describe(
      `an old CV, a file or an https:// URL: its text is answered and stored nowhere; ${SOURCE_PATHS}; ${SOURCE_LIMITS}`,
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
