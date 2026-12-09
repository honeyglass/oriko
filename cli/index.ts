/**
 * The door of cli/: the tool oriko, which bin/oriko.ts runs, as bin/ and the api tests use it.
 *
 * build: for the api tests only.
 *
 * @example import { oriko } from '#cli';
 */
// oriko.ts loads first: the folders declare their codes as they load, and `oriko schema` lists the
// codes in that order.
export { oriko } from './oriko.ts';
export { build } from './build.ts';
