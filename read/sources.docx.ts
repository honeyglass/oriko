/**
 * The text of a Word file, read from its ZIP through sources.jszip.ts.
 *
 * docxText: the paragraphs of word/document.xml, one per line.
 *
 * A Word file is a ZIP whose stated sizes can lie, so the unpacking itself stops at the limit.
 * Only the text inside w:t elements is taken; every other part of the XML is left out.
 *
 * @example const text = await docxText(bytes);
 */
import { $try } from '@honeyglass/utils/ts';
import { DOCUMENT, ENTITIES, READ_LIMITS, TOKEN } from './limits.ts';
import { entryOf } from './sources.jszip.ts';

type DocxText =
  { text: string; problem: null } | { text: null; problem: 'broken' | 'no-word' | 'too-large' };

/**
 * A byte that is no UTF-8 becomes U+FFFD. A byte order mark is dropped; it stands before the
 * first element, never inside a w:t.
 *
 * @param bytes - the ZIP archive
 * @returns the text, or why there is none: no ZIP, no Word file, or more than the limit unpacked
 */
export async function docxText(bytes: Uint8Array): Promise<DocxText> {
  const xml = await $try(entryOf(bytes, DOCUMENT, READ_LIMITS.documentBytes));
  if (xml.error !== null) return { text: null, problem: 'broken' };
  if (xml.data === null) return { text: null, problem: 'no-word' };
  if (xml.data.length > READ_LIMITS.documentBytes) return { text: null, problem: 'too-large' };
  return { text: paragraphs(new TextDecoder().decode(xml.data)), problem: null };
}

function paragraphs(xml: string) {
  let text = '';
  for (const match of xml.matchAll(TOKEN)) {
    const [token, run] = match;
    if (run !== undefined) text += decoded(run);
    else text += token === '<w:tab/>' ? ' ' : '\n';
  }
  return text;
}

// The five entities XML names, and character references; any other '&' stays as it is.
const decoded = (run: string) =>
  run.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (whole, name: string) => {
    if (name.startsWith('#x') || name.startsWith('#X'))
      return String.fromCodePoint(Number.parseInt(name.slice(2), 16));
    if (name.startsWith('#')) return String.fromCodePoint(Number.parseInt(name.slice(1), 10));
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
