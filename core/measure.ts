/**
 * The estimated height of a block, from its text alone.
 *
 * lineCount: the lines a text takes in a given width.
 * blockHeight: the height of a block without its section heading, in pt.
 * contactHeight: the height of the contact block at the top of the first page, in pt.
 * spacedRole, roleLines: the role below the name as the document writes it, and its lines.
 *
 * Nothing here can ask Google Docs how high a line is. The glyph widths are those of Open Sans
 * and the line heights those of the reference PDF, which the tests check against that PDF.
 *
 * @example const lines = lineCount('Angular, React, Signals', 157);
 */
import type { Block, Master } from './cv.schema.ts';
import {
  FONT_SIZE,
  GLYPH,
  LINE,
  ROLE_FONT_SIZE,
  SPACE,
  UNKNOWN_GLYPH,
  WEIGHT,
  WIDTH,
} from './limits.ts';
import { pt } from './metrics.ts';

const TEXT_WIDTH = pt(WIDTH.right - WIDTH.indent - WIDTH.textRight);
const RATED_NAME_WIDTH = pt(WIDTH.ratedName - WIDTH.indent);
const DETAIL_WIDTH = pt(WIDTH.jobTitle + WIDTH.jobDate);

function textWidth(text: string, weight: keyof typeof WEIGHT) {
  let units = 0;
  for (const char of text) units += GLYPH[char] ?? UNKNOWN_GLYPH;
  return (units / 1000) * FONT_SIZE * WEIGHT[weight];
}

/**
 * Lines break at spaces only, as Google Docs breaks them; a word wider than the line breaks inside.
 *
 * @param text - one paragraph
 * @param width - the width of the line, in pt
 * @param weight - the weight of the font
 * @returns the number of lines, at least one
 */
export function lineCount(text: string, width: number, weight: keyof typeof WEIGHT = 'regular') {
  const space = textWidth(' ', weight);
  let lines = 1;
  let x = 0;
  for (const word of text.split(' ')) {
    const wide = textWidth(word, weight);
    const joined = x === 0 ? wide : x + space + wide;
    const wraps = x > 0 && joined > width;
    if (wraps) lines += 1;
    x = wraps ? wide : joined;
    const inside = Math.max(0, Math.ceil(x / width) - 1);
    lines += inside;
    x -= inside * width;
  }
  return lines;
}

/**
 * @param block - a block of any kind
 * @returns its height from the first spacing to the last line, in pt
 */
export function blockHeight(block: Block) {
  switch (block.kind) {
    case 'job':
      return jobHeight(block);
    case 'rated':
      return titleHeight(block.title) + ratedHeight(block.items);
    case 'list':
      return titleHeight(block.title) + LINE.body * lineCount(block.items.join(', '), TEXT_WIDTH);
    case 'entries':
      return titleHeight(block.title) + entriesHeight(block.items);
  }
}

// The date shares the title's line and the place the employer's line, so neither adds a line.
function jobHeight(job: Extract<Block, { kind: 'job' }>) {
  const titleLines = lineCount(job.title, pt(WIDTH.jobTitle - WIDTH.jobIndent), 'bold');
  const employerLines = lineCount(
    `${job.employer} · ${job.place}`,
    DETAIL_WIDTH - pt(WIDTH.jobIndent),
  );
  let bulletLines = 0;
  for (const bullet of job.bullets)
    bulletLines += lineCount(bullet, DETAIL_WIDTH - pt(WIDTH.bulletIndent));
  const head = pt(SPACE.jobGap) + LINE.wide * titleLines + pt(SPACE.afterJobTitle);
  return head + LINE.body * (employerLines + bulletLines) + pt(SPACE.afterEmployer);
}

function titleHeight(title: string | undefined) {
  if (title === undefined) return 0;
  return (
    pt(SPACE.beforeTitle) + LINE.body * lineCount(title, TEXT_WIDTH, 'bold') + pt(SPACE.afterTitle)
  );
}

function ratedHeight(items: { name: string }[]) {
  const dots = LINE.dots + pt(SPACE.ratedPad);
  let height = 0;
  for (const item of items) {
    const name = LINE.body * lineCount(item.name, RATED_NAME_WIDTH) + pt(SPACE.ratedPad);
    height += Math.max(name, dots);
  }
  return height;
}

function entriesHeight(items: { title: string; note: string }[]) {
  let height = pt(SPACE.entryGap) * (items.length - 1);
  for (const item of items) {
    const lines = lineCount(item.title, TEXT_WIDTH, 'bold') + lineCount(item.note, TEXT_WIDTH);
    height += LINE.body * lines + pt(SPACE.afterEntryTitle);
  }
  return height;
}

/**
 * Google Docs ignores letter spacing, so the role is spaced out with real spaces.
 *
 * @param role - the role of the person
 * @returns the role with a space between letters and four between words
 */
export const spacedRole = (role: string) =>
  role
    .split(' ')
    .map(word => [...word].join(' '))
    .join('    ');

/**
 * Every letter of the spaced role is a word, so a role too wide breaks inside a word.
 *
 * @param role - the role of the person
 * @returns the lines the role takes beside the photo
 */
export function roleLines(role: string) {
  const width = pt(WIDTH.name - WIDTH.nameRight) * (FONT_SIZE / ROLE_FONT_SIZE);
  return lineCount(spacedRole(role), width, 'light');
}

/**
 * @param contact - the contact lines of the master file
 * @returns the height from the top of the column to the last contact row, in pt
 */
export function contactHeight(contact: Master['contact']) {
  const lineWidth = pt(WIDTH.right - WIDTH.contactIcon);
  let height = pt(SPACE.rightTop) + LINE.heading + pt(SPACE.afterContactHeading);
  for (const item of contact.items) {
    let lines = 0;
    for (const line of item.lines) lines += lineCount(line, lineWidth);
    height += LINE.body * lines + pt(SPACE.afterContactRow);
  }
  return height;
}
