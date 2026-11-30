/**
 * A source of `oriko read` that is a file, read by oriko's own code and never past a limit.
 *
 * readBounded: the bytes of the file, or the issue at the field that names it.
 * pathIssue: a refusal of the system on the path, as an issue for the caller.
 *
 * A source is a path or an address in one field, and adx has no field for that yet (adx TODO
 * #27), so the file may sit at any path the system lets oriko open, and its refusals keep codes
 * of oriko: SOURCE_NOT_FOUND, SOURCE_NOT_A_FILE, SOURCE_TOO_LARGE and SOURCE_REFUSED.
 *
 * @example const bytes = await readBounded({ role: 'posting', source: 'job.pdf' }, 10_000_000);
 */
import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import type { FileHandle } from 'node:fs/promises';
import { resolve } from 'node:path';
import { failed } from '@honeyglass/adx';
import { $try, shown } from '@honeyglass/utils/ts';
import type { Issues } from '../core/issues.ts';
import * as issue from './issues.ts';
import type { Role, Source } from './issues.ts';

const isMissing = (error: Error) => 'code' in error && error.code === 'ENOENT';

// Node marks an error of the operating system with the call that failed.
const isSystemError = (error: Error): error is Error & { code: string } =>
  'syscall' in error && 'code' in error && typeof error.code === 'string';

/**
 * A path the caller gave is the caller's to fix when another path or its access rights fix it,
 * and the person's to solve for any other answer of the system; any other error is a bug of
 * this program and flies on.
 *
 * @param error - the error of a call on the path
 * @param path - the path
 * @param source - the field that named it, and the path as typed
 * @returns the issue for the caller, or nothing for an error only the person solves
 */
export function pathIssue(error: Error, path: string, source: Source): Issues<Role> | undefined {
  if (isSystemError(error) === false) throw error;
  if (isMissing(error))
    return issue.atSource(issue.sourceNotFound, source, `There is no file ${shown(path)}`);
  if (PATH_CODES.has(error.code) === false) return undefined;
  const message = `The system refused ${shown(path)}: ${error.code}`;
  return issue.atSource(issue.sourceRefused, source, message);
}

// A definition from POSIX's error numbers: the codes another path or its access rights fix. Any
// other code, one nobody planned for too, goes to the person.
const PATH_CODES = new Set([
  'ENOTDIR',
  'EISDIR',
  'EACCES',
  'EPERM',
  'ELOOP',
  'ENAMETOOLONG',
  'EEXIST',
  'EROFS',
]);

/**
 * The kind and the size come from the opened file, so a file swapped after a check cannot slip
 * through, and the open never waits on a pipe. A relative path starts at the working directory
 * of the process.
 *
 * @param source - the field that names the file, and its path as typed
 * @param limit - the most bytes the file may hold
 * @returns the bytes; an issue for no regular file, more than limit bytes, or a path the system refuses
 * @throws adx's SYSTEM_REFUSED, kind ask, for any other refusal of the system
 */
export async function readBounded(source: Source, limit: number): Promise<Buffer | Issues<Role>> {
  const path = resolve(source.source);
  const opened = await $try(open(path, constants.O_RDONLY | constants.O_NONBLOCK));
  if (opened.error !== null) return refusedFor(opened.error, path, source);
  const read = await $try(regularBytes(opened.data, { path, limit, source }));
  await opened.data.close();
  return read.error === null ? read.data : refusedFor(read.error, path, source);
}

// An error only the person solves goes to adx whole, which sorts it.
function refusedFor(error: Error, path: string, source: Source) {
  const found = pathIssue(error, path, source);
  if (found === undefined) throw failed('Nothing was written.', error);
  return found;
}

type Bound = { path: string; limit: number; source: Source };

async function regularBytes(handle: FileHandle, { path, limit, source }: Bound) {
  const info = await handle.stat();
  if (info.isFile() === false)
    return issue.atSource(issue.sourceNotAFile, source, `${shown(path)} is no file`);
  const bytes = await readAtMost(handle, limit + 1);
  if (bytes.length <= limit) return bytes;
  return issue.atSource(issue.sourceTooLarge, source, `The input is larger than ${limit} bytes`);
}

// The size a stat reports can change before the read, so the read itself stops at the limit.
async function readAtMost(handle: FileHandle, size: number) {
  const chunks: Buffer[] = [];
  let total = 0;
  while (total < size) {
    const chunk = Buffer.alloc(Math.min(CHUNK_BYTES, size - total));
    const { bytesRead } = await handle.read(chunk, 0, chunk.length, null);
    if (bytesRead === 0) break;
    chunks.push(chunk.subarray(0, bytesRead));
    total += bytesRead;
  }
  return Buffer.concat(chunks);
}

const CHUNK_BYTES = 65_536;
