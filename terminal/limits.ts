/**
 * The constants of terminal/: where oriko lives, and the sizes of the terminal look, in the
 * preview and in its .docx.
 *
 * REPOSITORY: where oriko lives, as the credits name it and the terminal look links it.
 * LEFT, RIGHT, INDENT: the widths of the two columns of a sheet, and the indent of a group's items.
 * DOTS, BAR: the width of a rating, and the cells of a fill bar.
 * FACE, FACE_WIDTH, NAME_ROWS: Oriko where the photo stands, and the rows of the name block.
 * FRAME_LINES: the lines of a sheet around its rows.
 * FONT, SIZE, SPACING, PAGE_LINES, EDGE, SPARE_EDGE: the font, the lines and the edges of a page
 *   of the .docx.
 *
 * @example const pages = sheets(cv, plan, PAGE_LINES);
 */
import { CV_LIMITS } from '../core/limits.ts';

export const REPOSITORY = 'github.com/honeyglass/oriko';

export const LEFT = 52;
export const RIGHT = 25;
export const DOTS = CV_LIMITS.level + 1;
/** The cells of a fill bar; one cell is a tenth of a column. */
export const BAR = 10;
/** Where the photo stands: Oriko, the mascot of the logo, since the terminal shows no picture. */
export const FACE = [
  '  ╭───────┐ ',
  '  │       └┐',
  '  │ ●   ●  │',
  '  │•  ◡   •│',
  '  │ ── ─── │',
  '  ╰────────╯',
];
export const FACE_WIDTH = 12;
/** The rows of the name block of page 1, with a blank row above and one below it. */
export const NAME_ROWS = FACE.length + 2;

/** The lines of a sheet around its rows: the top edge, and the fill bars with their two edges. */
export const FRAME_LINES = 4;

/** The items of a group with a title stand this far in, below the title. */
export const INDENT = '  ';

export const FONT = 'Fira Code';
/** 11 pt, in half points. */
export const SIZE = 22;
/** The line spacing in 240ths of a single line: 12.27 pt, close enough for the frame to join. */
export const SPACING = 204;
/** The lines of a page: 797 pt at that spacing, which ends about 21 pt above the lower edge. */
export const PAGE_LINES = 65;
/** The edge above and left of the frame, in DXA: 21 pt, as left and right of the 554 pt lines. */
export const EDGE = 420;
/** Below and right, the page may hold more than the frame needs, so no line moves on or wraps. */
export const SPARE_EDGE = 300;
