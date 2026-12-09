/**
 * The door of read/: the command `oriko read` and the open web it reads from, as cli/ and the api
 * tests use them.
 *
 * noText, READ_LIMITS, textOf: for the api tests only.
 *
 * @example import { read, web } from '#read';
 */
export { read } from './documents.ts';
export { noText } from './issues.ts';
export { READ_LIMITS } from './limits.ts';
export { textOf } from './sources.text.ts';
export { web } from './sources.ts';
