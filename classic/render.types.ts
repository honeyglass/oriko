/**
 * The parts of the classic .docx as render.ts lays them out and render.docx.ts writes them.
 *
 * Document: the file, with its defaults, its bullets, its page, header, footer and content.
 * Paragraph, Run, Drawing, Hyperlink: a paragraph and what it holds.
 * Table, Row, Cell: a table, one row of it, and one cell of a row.
 * Border, Shading: the line along one edge of a cell or table, and the fill behind a paragraph or
 *   a cell.
 *
 * Every length is in DXA, a twentieth of a point, unless its field says otherwise, and every font
 * size in half points. A word such as 'exact' or 'clear' is the word of the .docx format itself.
 *
 * @example const run: Run = { kind: 'run', text: 'Jane', font: FONT.head, size: 40 };
 */

export type Document = {
  creator: string;
  title: string;
  /** What every run and every paragraph has unless it says otherwise. */
  defaults: { run: { font: string; size: number; color: string }; paragraph: { spacing: Spacing } };
  /** The lists a paragraph names by `numbering.reference`, each with the marks of its levels. */
  numbering: {
    reference: string;
    levels: {
      level: number;
      format: 'bullet';
      text: string;
      alignment: Alignment;
      style: {
        paragraph: { indent: Indent };
        run: { font: string; size: number; color: string };
      };
    }[];
  }[];
  page: {
    size: { width: number; height: number };
    margin: Margins & { header: number; footer: number };
  };
  /** The header and the footer of every page. */
  header: Paragraph[];
  footer: Paragraph[];
  children: (Paragraph | Table)[];
};

export type Paragraph = {
  kind: 'paragraph';
  children?: (Run | Drawing | Hyperlink)[];
  pageBreakBefore?: boolean;
  /** The font and size of the paragraph mark, which set the height of an empty paragraph. */
  run?: { font?: string; size: number };
  spacing?: Spacing;
  alignment?: Alignment;
  indent?: Indent;
  shading?: Shading;
  numbering?: { reference: string; level: number };
};

export type Run = {
  kind: 'run';
  text: string;
  font: string;
  size: number;
  color?: string;
  bold?: boolean;
  italics?: boolean;
  /** The space between letters, in twentieths of a point. */
  characterSpacing?: number;
  /** The line breaks before the text. */
  break?: number;
};

export type Drawing = {
  kind: 'drawing';
  /** The bytes of a PNG. */
  bytes: Uint8Array;
  /** In CSS pixels. */
  width: number;
  /** In CSS pixels. */
  height: number;
};

export type Hyperlink = { kind: 'hyperlink'; link: string; children: Run[] };

export type Table = {
  kind: 'table';
  width: number;
  columnWidths: number[];
  layout: 'fixed';
  borders: Borders & { insideHorizontal: Border; insideVertical: Border };
  margins: Margins;
  rows: Row[];
};

export type Row = {
  children: Cell[];
  height?: { value: number; rule: 'exact' };
  cantSplit?: boolean;
};

export type Cell = {
  children: (Paragraph | Table)[];
  width: number;
  borders: Borders;
  margins: Margins;
  columnSpan?: number;
  verticalMerge?: 'restart' | 'continue';
  verticalAlign?: 'center';
  shading?: Shading;
};

export type Border = { style: 'none' | 'single'; size: number; color: string };

export type Shading = { type: 'clear'; fill: string; color: string };

type Alignment = 'left' | 'right' | 'center';
type Spacing = { before?: number; after?: number; line?: number; lineRule?: 'exact' | 'auto' };
type Indent = { left?: number; right?: number; hanging?: number };
type Margins = { top: number; right: number; bottom: number; left: number };
type Borders = { top: Border; right: Border; bottom: Border; left: Border };
