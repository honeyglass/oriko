/**
 * The constants of read/: the limits of oriko read on a Word file and a download, and what it reads
 * of a source.
 *
 * READ_LIMITS: the unpacked text of a Word file, and the redirects and time of one download.
 * SOURCE_LIMITS, notesTooLarge: what each source may hold, and the message for notes past it.
 * SOURCE_PATHS: where a source file may lie, as the schema says it.
 * NO_KIND, HTML_START: the message for a kind oriko does not read, and the start of an HTML page.
 * DOCUMENT, TOKEN, ENTITIES: the text part of a Word file, what of its XML counts, and the
 *   entities XML names.
 * BLOCKS, INLINE, ROOTS, HEADINGS: the HTML elements whose text is kept.
 *
 * @example const web = remote('web', { label: 'the web', public: true, redirects: READ_LIMITS.redirects });
 */
import { FILE_LIMITS } from '../core/limits.ts';

export const READ_LIMITS = {
  /** The text inside a Word file once unpacked, which its ZIP may state falsely. */
  documentBytes: 5_000_000,
  /** The redirects one download may follow, adx's own highest number. */
  redirects: 5,
  /** One try of a download with all its redirects, from the first connect to the last byte. */
  downloadTimeout: 20_000,
} as const;

// What each source may hold, so the schema names the limits before a call meets one.
export const SOURCE_LIMITS = `at most ${FILE_LIMITS.readBytes} bytes, the text of a Word file at most ${READ_LIMITS.documentBytes} bytes, a download at most ${READ_LIMITS.redirects} redirects and ${READ_LIMITS.downloadTimeout / 1000} seconds a try`;

export const notesTooLarge = `The input is larger than ${FILE_LIMITS.readBytes} bytes`;

// Where a source file may lie, as for the picture of photo set.
export const SOURCE_PATHS =
  'a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default';

export const NO_KIND = 'The document is no PDF, Word file, HTML page or UTF-8 text';

// A page whose first element is html, after an optional XML declaration and comments.
export const HTML_START =
  /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<(?:!doctype\s+html|html)[\s>]/i;

export const DOCUMENT = 'word/document.xml';

// A text run, a tab, a line break or the end of a paragraph; nothing else of the XML counts.
export const TOKEN = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>|<\/w:p>/g;

// The five entities XML names.
export const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

// Elements whose content is kept: as a block of its own, inside a line, or only passed through.
export const BLOCKS = new Set([
  'main',
  'article',
  'section',
  'header',
  'div',
  'p',
  'blockquote',
  'figure',
  'figcaption',
  'address',
  'details',
  'summary',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'ul',
  'ol',
  'dl',
  'dt',
  'dd',
]);
export const INLINE = new Set([
  'a',
  'span',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'small',
  'mark',
  'time',
  'abbr',
  'code',
  'sub',
  'sup',
  's',
  'del',
  'ins',
  'q',
  'cite',
  'label',
]);
export const ROOTS = new Set(['html', 'body']);
export const HEADINGS: Record<string, number> = { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 };
