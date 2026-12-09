/**
 * The constants of core/: the block kinds and sizes of a CV, the files oriko reads, the distances
 * of the page, the font the estimate measures, and the parts of a .docx.
 *
 * COLUMN, KINDS: every block kind and the column it lives in.
 * ICONS: the icons a contact line may use.
 * CV_LIMITS: the largest sizes a CV may have.
 * JOB_FACTS, fixed: the fields of a job that state a fact, and those of a block a patch never
 *   changes.
 * FILE_LIMITS: the bytes the JSON input, a photo and a read file may have.
 * SPACE, WIDTH, HEIGHT: spacing and sizes in DXA, the unit of a .docx (20 DXA are 1 pt).
 * LINE: the height of one line per font, in pt.
 * COLUMN_HEIGHT, LEFT_START: how much a column holds, and where the left one starts, in pt.
 * DXA_PER_PT: the DXA of one pt.
 * GLYPH, UNKNOWN_GLYPH, WEIGHT, FONT_SIZE, ROLE_FONT_SIZE: the widths and sizes of Open Sans that
 *   the estimate measures a text with.
 * DOCUMENT, RELATIONS, PROPERTIES: the parts of a .docx that the last pass rewrites.
 * EPOCH: the one date of every entry of a .docx and of its document properties.
 *
 * The distances of the page are shared by the estimate and the renderer so the two cannot drift.
 * One spacing per kind of block, wherever the block stands: a moved block looks like its
 * neighbours. The values come from the reference PDF, which was less regular.
 *
 * @example const column = COLUMN[block.kind];
 */
export const COLUMN = { job: 'left', rated: 'right', list: 'right', entries: 'right' } as const;
export const KINDS = ['job', 'rated', 'list', 'entries'] as const;
export const ICONS = ['pin', 'home', 'phone', 'mail', 'globe'] as const;
export const CV_LIMITS = {
  level: 5,
  text: 300,
  items: 40,
  blocks: 60,
  pages: 4,
} as const;

/** The fields of a job that state a fact, unlike its bullets, which a profile may reword. */
export const JOB_FACTS = ['from', 'to', 'employer', 'title', 'place'] as const;

/** The id and the kind of a block, which a patch never changes. */
export const fixed = { id: true, kind: true } as const;

export const FILE_LIMITS = {
  inputBytes: 1_000_000,
  photoBytes: 20_000_000,
  /** A posting, notes or an old CV as a file or a download. */
  readBytes: 10_000_000,
} as const;

export const SPACE = {
  jobGap: 554,
  // A blank line between a job's title and its employer, so title and date read as its heading.
  afterJobTitle: 352,
  afterEmployer: 80,
  leftTopFirst: 583,
  // On a later page the left heading stands level with the right one, as a Google Docs PDF shows.
  leftTop: 260,
  sectionGap: 748,
  rightTop: 320,
  afterContactHeading: 378,
  afterContactRow: 120,
  headingToRated: 318,
  headingToText: 20,
  beforeTitle: 366,
  afterTitle: 120,
  ratedPad: 20,
  afterEntryTitle: 60,
  entryGap: 388,
} as const;

export const WIDTH = {
  page: 11906,
  left: 8500,
  right: 3300,
  leftText: 7766,
  // Left of a job's timeline, below the gray bar of its section heading.
  gutter: 1760,
  rail: 184,
  jobTitle: 3592,
  // Right of a job's title; wide enough for '06/2017 – 02/2021' on one line.
  jobDate: 2046,
  contactIcon: 564,
  ratedName: 1730,
  indent: 120,
  textRight: 40,
  jobIndent: 292,
  bulletIndent: 632,
  bulletHanging: 340,
  name: 4632,
  nameRight: 140,
} as const;

/** A4. */
export const HEIGHT = { page: 16838 } as const;

/** Open Sans 10 pt single and at 1.15, Calibri 14 pt, Arial 11 pt. */
export const LINE = { body: 13.62, wide: 15.66, heading: 17.09, dots: 12.65 } as const;

/**
 * The body is 794.9 pt high; spacer paragraphs take 3 pt, and 8 pt stay free for the estimate.
 *
 * Google Docs set a column of the reference CV up to 4.1 pt lower than estimated, summed over its
 * jobs, so the reserve is twice that.
 */
export const COLUMN_HEIGHT = 784;

/** Below the name block on the first page, measured in the reference PDF; below a spacer on the others. */
export const LEFT_START = { first: 181, other: 3 } as const;

export const DXA_PER_PT = 20;

/** Advance widths of Open Sans Regular, in thousandths of the font size. */
export const GLYPH: Record<string, number> = {
  ' ': 260,
  a: 556,
  b: 613,
  c: 476,
  d: 613,
  e: 562,
  f: 339,
  g: 548,
  h: 614,
  i: 253,
  j: 253,
  k: 525,
  l: 253,
  m: 930,
  n: 614,
  o: 604,
  p: 613,
  q: 613,
  r: 408,
  s: 477,
  t: 353,
  u: 614,
  v: 501,
  w: 778,
  x: 524,
  y: 504,
  z: 468,
  A: 633,
  B: 648,
  C: 631,
  D: 729,
  E: 556,
  F: 516,
  G: 728,
  H: 739,
  I: 279,
  J: 267,
  K: 614,
  L: 519,
  M: 903,
  N: 754,
  O: 779,
  P: 602,
  Q: 779,
  R: 618,
  S: 549,
  T: 553,
  U: 728,
  V: 595,
  W: 926,
  X: 577,
  Y: 560,
  Z: 571,
  0: 571,
  1: 571,
  2: 571,
  3: 571,
  4: 571,
  5: 571,
  6: 571,
  7: 571,
  8: 571,
  9: 571,
  ',': 245,
  '.': 266,
  ':': 266,
  ';': 266,
  '-': 322,
  '/': 367,
  '(': 296,
  ')': 296,
  '&': 729,
  '+': 571,
};
/** Wider than most letters, so an unknown character never makes a text look shorter than it is. */
export const UNKNOWN_GLYPH = 650;
export const WEIGHT = { regular: 1, bold: 1.07, light: 0.97 } as const;
export const FONT_SIZE = 10;
export const ROLE_FONT_SIZE = 8;

export const DOCUMENT = 'word/document.xml';
export const RELATIONS = 'word/_rels/document.xml.rels';
export const PROPERTIES = 'docProps/core.xml';

/** One date for every entry and for the document properties, so no build time enters the file. */
export const EPOCH = new Date('2000-01-01T00:00:00Z');
