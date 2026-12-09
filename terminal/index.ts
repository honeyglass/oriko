/**
 * The door of terminal/: the terminal look, as a .docx and as the text of `oriko preview`, as cli/
 * and the api tests use it.
 *
 * Document, Paragraph, Run, Hyperlink: the parts of the file renderTerminal lays out, for the api
 * tests only.
 *
 * @example import * as terminal from '#terminal';
 */
export { renderTerminal } from './render.ts';
export type { Document, Hyperlink, Paragraph, Run } from './render.types.ts';
export { preview } from './sheets.ts';
export { withCredits } from './with.credits.ts';
