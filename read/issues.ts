/**
 * The codes `oriko read` raises on adx, each declared once with its action and hint.
 *
 * nothingToRead, profileMissing: a call that names no source, and a posting without a profile.
 * sourceTooLarge: a Word file that unpacks past its limit, or notes that would grow past it.
 * unsupportedKind, unreadable, noText: a document oriko cannot turn into text.
 * Role, Source: the field that names a document, and that field with the path or URL it holds.
 * atSource: an issue at the field of its source, its message headed by the source.
 *
 * adx reads every source and raises its own codes for a file or a URL it cannot read, such as
 * FILE_NOT_FOUND, NOT_A_FILE, PATH_OUTSIDE, INPUT_TOO_LARGE, URL_NOT_ALLOWED and SERVER_REFUSED.
 * adx owns MISSING_INPUT and INPUT_TOO_LARGE, and a tool that declares one does not start, so
 * NOTHING_TO_READ and SOURCE_TOO_LARGE have names of their own. A code has one hint, so the
 * message names what differs.
 *
 * @example return issue.atSource(issue.noText, source, 'The document holds no text');
 */
import { shown } from '@honeyglass/utils/ts';
import { code } from '../core/adx.ts';
import type { Code } from '../core/adx.ts';
import type { Issues } from '../core/issues.ts';

export type Role = 'posting' | 'notes' | 'resume';
export type Source = { role: Role; source: string };

/**
 * Two notes share a field, so the message says which source the issue is about.
 *
 * @param declared - the code of the issue
 * @param source - the field that named the source, and the path or URL it holds
 * @param message - what is wrong with it
 * @returns the one issue, at that field
 */
export const atSource = (
  declared: Code,
  { role, source }: Source,
  message: string,
): Issues<Role> => [declared.at(role, `${shown(source)}: ${message}`)];

export const nothingToRead = code(
  'NOTHING_TO_READ',
  'fix',
  'Run the command and pass --posting, --notes or --resume with a file or an https:// URL',
);
export const profileMissing = code(
  'MISSING_OPTION',
  'fix',
  'Run the command for the existing profiles, or pass a new name in lower-case words joined by hyphens',
);

export const sourceTooLarge = code(
  'SOURCE_TOO_LARGE',
  'fix',
  'Pass a smaller document, or copy the text into a .txt or .md file and pass that file',
);

export const unsupportedKind = code(
  'UNSUPPORTED_KIND',
  'fix',
  'Save it as PDF or as text, then pass that file',
);
export const unreadable = code(
  'DOCUMENT_UNREADABLE',
  'fix',
  'Save it again as a new file without a password, or save the page, and pass that file',
);
export const noText = code(
  'NO_TEXT',
  'fix',
  'Copy the text into a .txt or .md file and pass that file',
);
