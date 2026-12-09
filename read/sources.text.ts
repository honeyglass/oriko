/**
 * A document as clean text: a posting, notes or an old CV, from a file or a download.
 *
 * textOf: the kind of the document, its text, and how many characters were replaced.
 * Kind: the kinds oriko reads.
 *
 * The kind comes from the content, never from a file name or a header a server sends. The list
 * holds PDF, Word, HTML and UTF-8 text; a kind nobody planned for is refused. Each issue stands at
 * the field of its source, its message headed by the source.
 *
 * @example const read = await textOf(bytes, { role: 'posting', source: 'job.pdf' });
 */
import { shown, trySync$ } from '@honeyglass/utils/ts';
import type { Issues } from '#core';
import { cleanText } from './clean.ts';
import * as issue from './issues.ts';
import type { Role, Source } from './issues.ts';
import { HTML_START, NO_KIND, READ_LIMITS } from './limits.ts';
import { docxText } from './sources.docx.ts';
import { htmlText } from './sources.html.ts';
import { pdfText } from './sources.pdf.ts';

export type Kind = 'pdf' | 'docx' | 'html' | 'text';

type Read = { kind: Kind; text: string; replaced: number };
type Raw = { kind: Kind; text: string };

/**
 * @param bytes - the whole document
 * @param source - the field that named it, and the path or URL it holds
 * @returns its kind and clean text; UNSUPPORTED_KIND, DOCUMENT_UNREADABLE, NO_TEXT or
 *   SOURCE_TOO_LARGE at that field
 */
export async function textOf(bytes: Uint8Array, source: Source): Promise<Read | Issues<Role>> {
  const raw = await rawText(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength), source);
  if (Array.isArray(raw)) return raw;
  const { text, replaced } = cleanText(raw.text);
  if (text === '') {
    const message = `The document behind --${shown(source.role)} holds no text, such as a scan`;
    return issue.atSource(issue.noText, source, message);
  }
  return { kind: raw.kind, text, replaced };
}

const unreadable = (source: Source, kind: string) =>
  issue.atSource(issue.unreadable, source, `The ${kind} is broken, encrypted or cannot be opened`);

const PDF = Buffer.from('%PDF-');
const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

// One property per kind, tested in this order; the first that holds decides.
async function rawText(bytes: Buffer, source: Source): Promise<Raw | Issues<Role>> {
  if (startsWith(bytes, PDF)) {
    const read = await pdfText(bytes);
    return read.error === null ? { kind: 'pdf', text: read.data } : unreadable(source, 'PDF');
  }
  if (startsWith(bytes, ZIP)) return wordText(bytes, source);
  const decoded = utf8(bytes);
  if (decoded === null) return issue.atSource(issue.unsupportedKind, source, NO_KIND);
  if (HTML_START.test(decoded)) return { kind: 'html', text: htmlText(decoded) };
  return { kind: 'text', text: decoded };
}

const startsWith = (bytes: Buffer, magic: Buffer) => bytes.subarray(0, magic.length).equals(magic);

// adx raises nothing for what a document holds, so the unpacked limit keeps a code of oriko.
async function wordText(bytes: Buffer, source: Source): Promise<Raw | Issues<Role>> {
  const read = await docxText(bytes);
  switch (read.problem) {
    case null:
      return { kind: 'docx', text: read.text };
    case 'no-word':
      return issue.atSource(issue.unsupportedKind, source, NO_KIND);
    case 'too-large': {
      const message = `The input is larger than ${READ_LIMITS.documentBytes} bytes`;
      return issue.atSource(issue.sourceTooLarge, source, message);
    }
    case 'broken':
      return unreadable(source, 'Word file');
  }
}

// Strict UTF-8, so a binary file is never read as text; a byte order mark is dropped.
function utf8(bytes: Buffer) {
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  const decoded = trySync$(() => decoder.decode(bytes));
  return decoded.error === null ? decoded.data : null;
}
