/**
 * The door of core/: what the features, cli/ and the api tests use of what every feature shares.
 *
 * adx enters the features and cli/ here, through adx.ts. lists: the sources of sources.ts, whose
 * cv and profile share their names with the fields of options.schema.ts.
 * profile, of options.schema.ts: for the api tests only.
 *
 * @example import { code, effect, lists } from '#core';
 */
export {
  Refused,
  after,
  atField,
  check,
  code,
  existing,
  hint,
  inFile,
  multiline,
  outFile,
  paged,
  program,
  remote,
  runDir,
  schema,
  step,
  tool,
} from './adx.ts';
export type { Code, Field, File, FileWriter, Issue, RemoteFile, Step, Written } from './adx.ts';
export { checkCv, laidOver } from './check.ts';
export {
  Block,
  ContactItem,
  ITEM,
  ITEM_PATCH,
  Id,
  Item,
  Language,
  Master,
  NewCv,
  PATCH,
  Page,
  Profile,
  Text,
} from './cv.schema.ts';
export {
  assets,
  cvFile,
  cvNames,
  files,
  here,
  home,
  postingFile,
  profileFile,
  profileNames,
  work,
} from './home.ts';
export {
  FILE,
  below,
  noCv,
  oversized,
  placedEach,
  placedIn,
  unknownBlock,
  unknownCv,
  within,
} from './issues.ts';
export type { Found, Issues, Path, Stored } from './issues.ts';
export { COLUMN, CV_LIMITS, FILE_LIMITS, HEIGHT, ICONS, KINDS, SPACE, WIDTH } from './limits.ts';
export {
  atFields,
  atHome,
  checked,
  chosenName,
  cvField,
  noStoredCv,
  parseStored,
  profileCvOf,
  shownCv,
  storedCv,
  storedJson,
} from './load.ts';
export type { Checked } from './load.ts';
export { spacedRole } from './measure.ts';
export { cv, profile } from './options.schema.ts';
export { effect, list, options, read } from './options.ts';
export { Plan } from './place.schema.ts';
export type { Column, Heading, Placed } from './place.schema.ts';
export { fileOf, fit, keyOf, pagePlan, place } from './place.ts';
export type { Fit } from './place.ts';
export * as lists from './sources.ts';
export { stable } from './zip.ts';
