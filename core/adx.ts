/**
 * The one place `@honeyglass/adx` enters oriko: every value and type of adx the code uses.
 *
 * Every other file of the code takes adx from here, so a change of adx meets oriko in this file
 * first. It re-exports and decides nothing. The tests import `@honeyglass/adx` and
 * `@honeyglass/adx/test` themselves.
 *
 * @example import { code } from '../core/adx.ts';
 */
export {
  Refused,
  after,
  atField,
  check,
  code,
  cwd,
  envDir,
  existing,
  failed,
  global,
  hint,
  inFile,
  issueAnswer,
  multiline,
  outFile,
  paged,
  program,
  remote,
  root,
  runDir,
  schema,
  step,
  tool,
} from '@honeyglass/adx';
export type {
  Code,
  Field,
  File,
  FileWriter,
  Issue,
  RemoteFile,
  Root,
  Source,
  Step,
  Written,
} from '@honeyglass/adx';
