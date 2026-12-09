/**
 * The sources of one `oriko read` as clean text: files the call names, or https pages.
 *
 * web: the open web as a remote of adx, which the tool lists.
 * documentsOf: every source of a call, read and turned into text, or every issue of every source.
 * Document: one source with its kind and text.
 *
 * adx reads every source: a file in the working directory or below the directory of --files, with
 * no link followed inside them, and a URL through the public remote, so it never reaches a server
 * that is not public: over https on port 443 at a public address, checked again at every redirect.
 * adx checks each path and each URL before the handler, so the issues here are those of reading.
 * Every code of a source, adx's and oriko's, stands at the place of its value, such as `notes.1`.
 *
 * @example const read = await documentsOf({ posting, notes: [], resume: undefined });
 */
import { $try } from '@honeyglass/utils/ts';
import { Refused, atField, remote } from '../core/adx.ts';
import type { File, Issue, RemoteFile } from '../core/adx.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import type { Issues, Path } from '../core/issues.ts';
import type { Role, Source } from './issues.ts';
import { READ_LIMITS } from './limits.ts';
import { textOf } from './text.ts';
import type { Kind } from './text.ts';

export type Document = Source & { kind: Kind; text: string; replaced: number };

export const web = remote('web', {
  label: 'the web',
  public: true,
  redirects: READ_LIMITS.redirects,
  timeout: READ_LIMITS.downloadTimeout,
  bytes: FILE_LIMITS.readBytes,
});

/**
 * One answer names the issues of every source, so a call with several broken ones is fixed at once.
 *
 * @param sources - the posting, the notes and the old CV a call names
 * @returns every document, in the order of the options; else every issue of every source
 * @throws adx's refusal of a source that is a bug or stands elsewhere, as adx raised it
 */
export async function documentsOf(sources: {
  posting: File | RemoteFile | undefined;
  notes: (File | RemoteFile)[];
  resume: File | RemoteFile | undefined;
}): Promise<{ documents: Document[] } | Issues<Role>> {
  const { posting, notes, resume } = sources;
  const read = await Promise.all([
    ...(posting === undefined ? [] : [documentOf(['posting'], posting)]),
    ...notes.map((note, index) => documentOf(['notes', index], note)),
    ...(resume === undefined ? [] : [documentOf(['resume'], resume)]),
  ]);
  const [first, ...more] = read.flatMap(one => (Array.isArray(one) ? one : []));
  if (first !== undefined) return [first, ...more];
  return { documents: read.flatMap(one => (Array.isArray(one) ? [] : [one])) };
}

// The kind of a document comes from its content, never from its name; the answer names the path
// or the URL as the caller typed it. The text raises at the field, so its issues move to the place
// of the value, where adx's stand.
async function documentOf(
  place: Path<Role>,
  file: File | RemoteFile,
): Promise<Document | Issues<Role>> {
  const source = { role: place[0], source: file.typed };
  const bytes = await bytesOf(file, place);
  if (Array.isArray(bytes)) return bytes;
  const read = await textOf(bytes, source);
  if (Array.isArray(read) === false) return { ...source, ...read };
  const [first, ...rest] = read;
  return [atField(first, place), ...rest.map(issue => atField(issue, place))];
}

// adx refuses a file or a URL by throwing, so the refusal is taken here and the call reads on.
async function bytesOf(
  file: File | RemoteFile,
  place: Path<Role>,
): Promise<Uint8Array | Issues<Role>> {
  const got = await $try(() => file.bytes(FILE_LIMITS.readBytes));
  return got.error === null ? got.data : issuesOf(got.error, place);
}

/**
 * adx raises the refusal of a source at the place of its value, so nothing is placed here.
 *
 * @param error - what the read threw
 * @param place - the place of the value in the input, such as notes.1
 * @returns the issues of adx's refusal, which stand at that place
 * @throws the error itself when it is no refusal of this source: a bug, or an issue that stands
 *   elsewhere
 */
function issuesOf(error: Error, place: Path<Role>): Issues<Role> {
  if (error instanceof Refused === false || error.kind === 'bug') throw error;
  const [first, ...rest] = error.issues.filter(issue => standsAt(issue, place));
  if (first === undefined || rest.length + 1 !== error.issues.length) throw error;
  return [first, ...rest];
}

const standsAt = <F extends string>(issue: Issue, place: Path<F>): issue is Issue<F> =>
  issue.path?.length === place.length && place.every((key, index) => issue.path?.[index] === key);
