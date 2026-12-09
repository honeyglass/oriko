/**
 * The parts of the terminal .docx as render.ts lays them out and render.docx.ts writes them.
 *
 * Document: the file, with its title, its page and its paragraphs.
 * Paragraph, Run, Hyperlink: one line of a sheet, a run of text in it, and a hyperlink that holds
 *   runs.
 *
 * Every length is in DXA, a twentieth of a point, and every font size in half points; a line
 * spacing is in 240ths of a single line.
 *
 * @example const run: Run = { kind: 'run', text, font: FONT, size: SIZE };
 */

export type Document = {
  title: string;
  page: {
    size: { width: number; height: number };
    margin: {
      top: number;
      bottom: number;
      left: number;
      right: number;
      header: number;
      footer: number;
    };
  };
  children: Paragraph[];
};

export type Paragraph = {
  pageBreakBefore: boolean;
  spacing: { before: number; after: number; line: number };
  children: (Run | Hyperlink)[];
};

export type Run = { kind: 'run'; text: string; font: string; size: number };

export type Hyperlink = { kind: 'hyperlink'; link: string; children: Run[] };
