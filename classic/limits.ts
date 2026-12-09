/**
 * The constants of classic/: the colors, fonts and sizes of the classic look, and of the photo.
 *
 * COLOR, FONT: the colors and the fonts of the .docx.
 * ICON_SIZE: the edge length of each contact icon, in pt.
 * NAME_COLUMNS, GUTTER: the columns of the name block, and the width left of the page beside the
 *   two columns, in DXA.
 * PIXEL, LINE_WIDTH: one pixel, and the timeline drawn as a column, in DXA.
 * NO_MARGINS, NO_BORDER, NO_BORDERS: a cell without margins, and a border and a cell without one.
 * TIMELINE, shadedLine: the borders of a timeline's rail, and the shading of the line it draws.
 * LOOKS: the values where Google Docs and LibreOffice set the .docx apart, by engine.
 * UNREADABLE: the message for a photo that is no picture.
 * PHOTO_SIDE, SAMPLES: the edge of a stored photo, and the samples that smooth its circle.
 *
 * @example const run: Run = { kind: 'run', text, font: FONT.sans, size: 20, color: COLOR.text };
 */
import { WIDTH } from '#core';

export const COLOR = {
  text: '262626',
  black: '000000',
  bar: '595959',
  line: 'A6A6A6',
  dotOn: '404040',
  dotOff: 'D8D8D8',
};
export const FONT = {
  sans: 'Open Sans',
  light: 'Open Sans Light',
  head: 'Calibri',
  symbol: 'Arial',
};
/** The edge length of each contact icon, in pt. */
export const ICON_SIZE = { pin: 9.64, home: 9.64, phone: 7.94, mail: 8.79, globe: 7.94 } as const;
export const NAME_COLUMNS = [754, 1190, 1190, WIDTH.name];
export const GUTTER = WIDTH.page - WIDTH.left - WIDTH.right;

/** One pixel of 1/96 inch, in DXA. */
export const PIXEL = 15;
/** The timeline drawn as a column for LibreOffice, 1 pt wide as Google Docs draws the border. */
export const LINE_WIDTH = 20;

export const UNREADABLE = 'The photo is neither a PNG nor a JPEG picture';

export const NO_MARGINS = { top: 0, bottom: 0, left: 0, right: 0 };

// 'none' is docx's BorderStyle.NONE.
export const NO_BORDER = { style: 'none' as const, size: 0, color: 'FFFFFF' };
export const NO_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };
// 'single' is docx's BorderStyle.SINGLE.
export const TIMELINE = {
  ...NO_BORDERS,
  right: { style: 'single' as const, size: 6, color: COLOR.line },
};
// 'clear' is docx's ShadingType.CLEAR.
export const shadedLine = { type: 'clear' as const, fill: COLOR.line, color: 'auto' };

/**
 * The values where the two engines differ, in DXA; an absent gap is the 1 pt gap paragraph.
 *
 * Google Docs draws the header bar 15 pt high, sets an empty 1 pt paragraph before a table about
 * 3 pt high, grows the exact photo row to the photo's line, rounds every table column to whole
 * pixels of 1/96 inch, draws a cell border 1 pt wide inside the cell, ignores the spacing
 * between letters, and sets an image on whole pixels with a margin of 2 pixels around it, so the
 * exact photo row grows by those margins. The LibreOffice values
 * reproduce the Google Docs PDFs of the examples in examples/showcase to a quarter point.
 */
export const LOOKS: Record<
  'google' | 'libreoffice',
  {
    headerBar: number;
    pageGap?: number;
    cellGap?: number;
    tableGap?: number;
    imageMargin: number;
    pixels: boolean;
    letterSpacing: boolean;
  }
> = {
  google: { headerBar: 252, imageMargin: 0, pixels: false, letterSpacing: true },
  libreoffice: {
    headerBar: 300,
    pageGap: 62,
    cellGap: 68,
    tableGap: 63,
    imageMargin: 30,
    pixels: true,
    letterSpacing: false,
  },
};

/** The edge of a stored photo in pixels: about 360 dpi at the size the photo has on the page. */
export const PHOTO_SIDE = 600;
/** Samples per axis and pixel, so the edge of the circle is smooth. */
export const SAMPLES = 4;
