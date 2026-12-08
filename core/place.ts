/**
 * The page plan: which block lands on which page, in which column, each block whole.
 *
 * Plan, Column, Placed, Heading: the plan and its parts, as a schema `oriko plan` answers and
 * as the types the renderers read.
 * pagePlan: the plan of a checked CV, or the blocks that do not fit, with paths into the CV.
 * place: the same on adx, each issue below the file it lies in, such as `cv.pages`.
 * fileOf: the file an issue of the check or of the page plan lies in.
 * fit, Fit: whether a CV an edit changed still fits its pages, with the profile the call names,
 * answered and not refused.
 * Located, keyOf: what tells the file of an issue, its code and its path, and both as one key.
 *
 * A column fills from the top, block by block. A block that no longer fits goes to the next
 * page as a whole, with its section heading; it is never split.
 *
 * @example const placed = place(await checked(cv, profile, atFields));
 */
import { issueAnswer } from '@honeyglass/adx';
import { shown } from '@honeyglass/utils/ts';
import { z } from 'zod';
import { check } from './check.ts';
import { COLUMN } from './cv.limits.ts';
import type { Block, Master } from './cv.schema.ts';
import * as issue from './issues.ts';
import { FILE, below, hasIssues, placedEach, within } from './issues.ts';
import type { Found, Issues, Stored } from './issues.ts';
import type { Checked } from './load.ts';
import { blockHeight, contactHeight, roleLines } from './measure.ts';
import { COLUMN_HEIGHT, LEFT_START, LINE, SPACE, pt } from './metrics.ts';

const Heading = z.object({
  text: z.string().describe('the title of the section'),
  before: z.number().describe('the space above it in DXA'),
  after: z.number().describe('the space below it in DXA'),
});
const Placed = z.object({
  id: z.string().describe('the id of the block'),
  height: z.number().describe('its height in pt, its heading included'),
  heading: Heading.nullable().describe('the section heading above it, if it starts one'),
});
const Column = z.object({
  used: z.number().describe('the pt the blocks take'),
  free: z.number().describe('the pt left on the page'),
  blocks: z.array(Placed).describe('the blocks of the column, from the top'),
});
export const Plan = z.object({
  pages: z.array(z.object({ left: Column, right: Column })).describe('one entry per page'),
});

/** A section heading above a block, with its spacing in DXA. */
export type Heading = z.output<typeof Heading>;
/** A block on a page; the height includes the heading, in pt. */
export type Placed = z.output<typeof Placed>;
export type Column = z.output<typeof Column>;
export type Plan = z.output<typeof Plan>;

/**
 * @param checked - a checked CV, hidden blocks already left out, and its two files as read
 * @returns the plan; ROLE_TOO_LONG, BLOCK_TOO_TALL and PAGE_OVERFLOW below the file they lie in,
 *   such as `cv.pages`
 */
export function place({ master, cv, profile }: Checked): Plan | Issues<Stored> {
  const placed = pagePlan(master);
  if (Array.isArray(placed) === false) return placed;
  const file = fileOf(cv, profile);
  return placedEach(placed, found => below(file(found), found));
}

/**
 * An issue the CV alone raises lies in the CV. Any other lies in the profile when the profile
 * holds a value at its path, and in the CV otherwise, so a path always leads to a value in the
 * file its first part names: a long role the profile sets is `profile.person.role`, and a page
 * overflow the profile causes stays `cv.pages`, since a profile holds no `pages`.
 *
 * @param cv - the CV as its file holds it
 * @param profile - the profile as its file holds it, or nothing
 * @returns the file of each issue of the check, of the page plan or of the photo, with the
 *   profile applied
 */
export function fileOf(cv: unknown, profile: unknown): (found: Located) => Stored {
  if (profile === undefined) return () => 'cv';
  const own = new Set(aloneIssues(cv).map(keyOf));
  return found =>
    own.has(keyOf(found)) === false && holds(profile, within(found)) ? 'profile' : 'cv';
}

// What the check and the page plan find in the CV without the profile.
function aloneIssues(cv: unknown): Found[] {
  const alone = check(cv);
  if (Array.isArray(alone)) return alone;
  const placed = pagePlan(alone);
  return Array.isArray(placed) ? placed : [];
}

/** What fileOf reads of an issue: its code, and its path in the CV with the profile applied. */
export type Located = Pick<Found, 'code' | 'path'>;

export const keyOf = (found: Located) => `${found.code} ${within(found).join('.')}`;

// Whether the value holds a key at each part of the path; the empty path is the value itself.
function holds(value: unknown, path: (string | number)[]) {
  let at = value;
  for (const part of path) {
    const keys = new Map<string, unknown>(
      typeof at === 'object' && at !== null ? Object.entries(at) : [],
    );
    if (keys.has(`${part}`) === false) return false;
    at = keys.get(`${part}`);
  }
  return true;
}

/** Whether a CV fits its pages, and what the check or the page plan would refuse in it. */
export type Fit = { fits: boolean; layout: ReturnType<typeof asData>[] };

/**
 * An edit may make a CV too long, or leave the profile with a block the CV no longer has, and the
 * edit still stands, so this answers and refuses nothing. The profile is applied as plan applies
 * it. `layout` holds each issue as data, as adx answers it, with its path inside its file.
 *
 * @param master - a CV that passed its schema
 * @param profile - the profile the call names, as its file holds it, or nothing
 * @returns whether it fits, and the issues of the check or of the page plan, if any
 */
export function fit(master: Master, profile: unknown): Fit {
  const cv = check(master, profile);
  const placed = Array.isArray(cv) ? cv : pagePlan(cv);
  const found = Array.isArray(placed) ? placed : [];
  return { fits: found.length === 0, layout: found.map(asData) };
}

// adx reads an issue back as the data an answer holds; its path leads into the CV, not to FILE.
function asData(found: Found) {
  const { code, message, hint } = issueAnswer(found);
  return { code, path: within(found).join('.'), message, hint };
}

type Side = 'left' | 'right';

type Spot = Placed & { page: number; bottom: number };

/**
 * @param cv - a checked CV, hidden blocks already left out
 * @returns the plan, or one issue per block that is too high and per column that needs more
 *   pages, each at its place in the CV, below FILE
 */
export function pagePlan(cv: Master): Plan | Issues<typeof FILE> {
  const left = fillColumn(cv, 'left');
  const right = fillColumn(cv, 'right');
  const issues = [
    ...roleTooLong(cv.person.role),
    ...tooTall(left),
    ...tooTall(right),
    ...overflow(cv, left, 'left'),
    ...overflow(cv, right, 'right'),
  ];
  if (hasIssues(issues)) return issues;
  const count = Math.max(1, ...[...left, ...right].map(spot => spot.page + 1));
  const pages = Array.from({ length: count }, (_, page) => ({
    left: columnOf(cv, left, 'left', page),
    right: columnOf(cv, right, 'right', page),
  }));
  return { pages };
}

function fillColumn(cv: Master, side: Side) {
  const spots: Spot[] = [];
  let page = 0;
  let y = columnStart(cv, side, page);
  let previous: Block | null = null;
  for (const block of cv.blocks) {
    if (COLUMN[block.kind] !== side) continue;
    const pinned = (block.page ?? 1) - 1;
    if (pinned > page) [page, y, previous] = [pinned, columnStart(cv, side, pinned), null];
    const fitsHere =
      previous === null ||
      y + heightWith(headingOf(cv, block, previous, side, page), block) <= COLUMN_HEIGHT;
    if (fitsHere === false) [page, y, previous] = [page + 1, columnStart(cv, side, page + 1), null];
    const heading = headingOf(cv, block, previous, side, page);
    const height = heightWith(heading, block);
    y += height;
    spots.push({ id: block.id, height: round(height), heading, page, bottom: y });
    previous = block;
  }
  return spots;
}

const round = (value: number) => Math.round(value * 10) / 10;

function columnStart(cv: Master, side: Side, page: number) {
  if (side === 'left') return page === 0 ? LEFT_START.first : LEFT_START.other;
  return page === 0 ? contactHeight(cv.contact) : 0;
}

// A heading stands above the first block of a section on a page, so it repeats on the next page.
function headingOf(
  cv: Master,
  block: Block,
  previous: Block | null,
  side: Side,
  page: number,
): Heading | null {
  if (previous?.section === block.section) return null;
  const before = previous === null ? topGap(cv, side, page) : SPACE.sectionGap;
  return { text: block.section, before, after: gapBelowHeading(block) };
}

function topGap(cv: Master, side: Side, page: number) {
  if (side === 'left') return page === 0 ? SPACE.leftTopFirst : SPACE.leftTop;
  return page === 0 ? belowContact(cv) : SPACE.rightTop;
}

/**
 * The right heading of page 1 stands level with the left one, however long the contact block is.
 *
 * @param cv - a checked CV
 * @returns the space above that heading in DXA, at least the space between two sections
 */
function belowContact(cv: Master) {
  const leftHeading = LEFT_START.first + pt(SPACE.leftTopFirst);
  const gap = Math.round((leftHeading - contactHeight(cv.contact)) * DXA_PER_PT);
  return Math.max(SPACE.sectionGap, gap);
}

const DXA_PER_PT = 20;

// A titled group sits as far below its heading as a job below its own, so the two first lines
// of a page stand level. An untitled block keeps the distance to its content.
function gapBelowHeading(block: Block) {
  if (block.kind === 'job') return 0;
  if (block.title !== undefined) return SPACE.jobGap - SPACE.beforeTitle;
  return block.kind === 'rated' ? SPACE.headingToRated : SPACE.headingToText;
}

function heightWith(heading: Heading | null, block: Block) {
  if (heading === null) return blockHeight(block);
  return pt(heading.before + heading.after) + LINE.heading + blockHeight(block);
}

// The name block has a fixed height, so a second role line would fall below it.
function roleTooLong(role: string): Found[] {
  if (roleLines(role) === 1) return [];
  const message = `The role ${shown(role)} takes more than one line beside the photo`;
  return [issue.roleTooLong.at([FILE, 'person', 'role'], message)];
}

function tooTall(spots: Spot[]) {
  const issues: Found[] = [];
  for (const spot of spots) {
    if (spot.bottom <= COLUMN_HEIGHT) continue;
    const over = Math.ceil(spot.bottom - COLUMN_HEIGHT);
    const message = `The block ${spot.id} is about ${over} pt higher than a page holds`;
    issues.push(issue.blockTooTall.at([FILE, 'blocks', spot.id], message));
  }
  return issues;
}

// A code has one hint, so the message names the column.
function overflow(cv: Master, spots: Spot[], side: Side): Found[] {
  const late = spots.filter(spot => spot.page >= cv.pages).map(spot => spot.id);
  if (late.length === 0) return [];
  const message = `These blocks of the ${side} column land after page ${cv.pages}: ${late.join(', ')}`;
  return [issue.pageOverflow.at([FILE, 'pages'], message)];
}

function columnOf(cv: Master, spots: Spot[], side: Side, page: number): Column {
  const here = spots.filter(spot => spot.page === page);
  const used = here.at(-1)?.bottom ?? columnStart(cv, side, page);
  const blocks = here.map(({ id, height, heading }) => ({ id, height, heading }));
  return { used: round(used), free: round(COLUMN_HEIGHT - used), blocks };
}
