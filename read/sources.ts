/**
 * The sources of one `oriko read` as clean text: files anywhere on the disk, or https pages.
 *
 * web: the open web as a remote of adx, which the tool lists.
 * documentsOf: every source of a call, read and turned into text, or every issue of every source.
 * Role, Document: the field that names a source, and one source with its kind and text.
 *
 * adx reads an address (adx decision 99): through the public remote, over https on port 443 at a
 * public address, checked again at every redirect, and with its own codes at the field of the
 * source. One field takes a path or an address, which adx has no field for yet (adx TODO #27),
 * so a file is still read by ./files.ts, at any path and with codes of oriko.
 *
 * @example const read = await documentsOf({ posting: 'job.pdf', notes: [], resume: undefined });
 */
import { Refused, remote } from '@honeyglass/adx';
import type { Issue } from '@honeyglass/adx';
import { $try } from '@honeyglass/utils/ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import type { Issues } from '../core/issues.ts';
import { readBounded } from './files.ts';
import type { Role, Source } from './issues.ts';
import { READ_LIMITS } from './limits.ts';
import { textOf } from './text.ts';
import type { Kind } from './text.ts';

export type { Role } from './issues.ts';
export type Document = Source & { kind: Kind; text: string; replaced: number };

export const web = remote('web', {
  as: 'the web',
  public: true,
  redirects: READ_LIMITS.redirects,
  seconds: READ_LIMITS.downloadSeconds,
  bytes: FILE_LIMITS.readBytes,
});

/**
 * One answer names the issues of every source, so a call with several broken ones is fixed at once.
 *
 * @param sources - the posting, the notes and the old CV a call names
 * @returns every document, in the order of the options; else every issue of every source
 * @throws adx's SYSTEM_REFUSED, kind ask, for a refusal of the system on a file that no other
 *   path fixes
 */
export async function documentsOf(sources: {
  posting: string | undefined;
  notes: string[];
  resume: string | undefined;
}): Promise<{ documents: Document[] } | Issues<Role>> {
  const read = await Promise.all(sourcesOf(sources).map(documentOf));
  const [first, ...more] = read.flatMap(one => (Array.isArray(one) ? one : []));
  if (first !== undefined) return [first, ...more];
  return { documents: read.flatMap(one => (Array.isArray(one) ? [] : [one])) };
}

const sourcesOf = (sources: Parameters<typeof documentsOf>[0]): Source[] => [
  ...(sources.posting === undefined ? [] : [{ role: 'posting' as const, source: sources.posting }]),
  ...sources.notes.map(source => ({ role: 'notes' as const, source })),
  ...(sources.resume === undefined ? [] : [{ role: 'resume' as const, source: sources.resume }]),
];

// The kind of a document comes from its content, never from its name.
async function documentOf(input: Source): Promise<Document | Issues<Role>> {
  const bytes = await bytesOf(input);
  if (Array.isArray(bytes)) return bytes;
  const read = await textOf(bytes, input);
  return Array.isArray(read) ? read : { ...input, ...read };
}

// A source with a scheme is an address, anything else a path. Which address may be read is
// adx's to check, not this line's.
const bytesOf = (input: Source) =>
  /^[a-z][a-z0-9+.-]*:\/\//i.test(input.source)
    ? downloaded(input)
    : readBounded(input, FILE_LIMITS.readBytes);

// adx refuses an address by throwing, so the refusal is taken here and the call reads on.
async function downloaded({ role, source }: Source): Promise<Uint8Array | Issues<Role>> {
  const got = await $try(() => web.get(source, 'bytes', { at: role }));
  return got.error === null ? got.data : issuesOf(got.error, role);
}

/**
 * adx raises the refusal of an address at the field `at` names, so nothing is placed here.
 *
 * @param error - what the download threw
 * @param role - the field that names the address
 * @returns the issues of adx's refusal, which stand at that field
 * @throws the error itself when it is no refusal of this source: a bug, or an issue that stands
 *   elsewhere
 */
function issuesOf(error: Error, role: Role): Issues<Role> {
  if (error instanceof Refused === false || error.kind === 'bug') throw error;
  const [first, ...rest] = error.issues.filter(issue => standsAt(issue, role));
  if (first === undefined || rest.length + 1 !== error.issues.length) throw error;
  return [first, ...rest];
}

const standsAt = <F extends string>(issue: Issue, field: F): issue is Issue<F> =>
  issue.path?.length === 1 && issue.path[0] === field;
