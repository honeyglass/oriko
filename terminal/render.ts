/**
 * The layout of the .docx of a CV in the look of the terminal preview: each sheet of the preview on
 * an A4 page.
 *
 * renderTerminal: the bytes of that .docx for a checked CV and its plan.
 *
 * Fira Code is the one monospace font of Google Docs that sets every character of a sheet in the
 * same width. The sizes in limits.ts are measured in a PDF that Google Docs made: 84 characters at
 * 11 pt are 554 pt wide, and a line at single spacing is 14.43 pt high. Each sheet grows with empty
 * rows to the height of the page, so its frame runs along all four edges, about 21 pt from each.
 *
 * The layout is chosen here, in the parts of render.types.ts; render.docx.ts only writes it with
 * the docx library. Then `stable` of core/zip.ts fixes the dates and numbers the hyperlinks.
 *
 * @example const docx = await renderTerminal(cv, plan);
 */
import { HEIGHT, WIDTH, stable } from '#core';
import type { Master, Plan } from '#core';
import { EDGE, FONT, PAGE_LINES, REPOSITORY, SIZE, SPACING, SPARE_EDGE } from './limits.ts';
import { docxOf } from './render.docx.ts';
import type { Document, Hyperlink, Paragraph, Run } from './render.types.ts';
import { repositoryLines, sheets } from './sheets.ts';

/**
 * @param cv - a checked CV
 * @param plan - the plan place() made for this CV
 * @returns the bytes of the .docx, the same for the same input
 */
export async function renderTerminal(cv: Master, plan: Plan) {
  const pages = sheets(cv, plan, PAGE_LINES);
  const spacing = lineSpacing(Math.max(...pages.map(lines => lines.length)));
  const links = repositoryLines();
  const paragraphs = pages.flatMap((lines, page) =>
    lines.map((text, row) => line(linked(text, links), spacing, page > 0 && row === 0)),
  );
  return stable(await docxOf(document(paragraphs)));
}

// A sheet taller than a page gets a tighter spacing for every page, so no sheet spills over.
const lineSpacing = (tallest: number) =>
  Math.min(SPACING, Math.floor((SPACING * PAGE_LINES) / tallest));

const line = (children: (Run | Hyperlink)[], spacing: number, isPageStart: boolean): Paragraph => ({
  pageBreakBefore: isPageStart,
  spacing: { before: 0, after: 0, line: spacing },
  children,
});

const run = (text: string): Run => ({ kind: 'run', text, font: FONT, size: SIZE });

/**
 * The URL of oriko in the credits becomes a hyperlink a reader of the PDF can click.
 *
 * The right column breaks the URL over lines, so a row links when its right cell holds
 * exactly one of those lines; the left column may hold the same text without a hyperlink.
 *
 * @param text - one row of a sheet
 * @param links - the lines of the URL
 * @returns the runs of the row, the URL line as a hyperlink
 */
function linked(text: string, links: string[]): (Run | Hyperlink)[] {
  const cell = text.split('│').at(-2)?.trim() ?? '';
  if (links.includes(cell) === false) return [run(text)];
  const at = text.lastIndexOf(cell);
  const hyperlink: Hyperlink = {
    kind: 'hyperlink',
    link: `https://${REPOSITORY}`,
    children: [run(cell)],
  };
  return [run(text.slice(0, at)), hyperlink, run(text.slice(at + cell.length))];
}

function document(paragraphs: Paragraph[]): Document {
  return {
    title: 'Curriculum Vitae',
    page: {
      size: { width: WIDTH.page, height: HEIGHT.page },
      margin: {
        top: EDGE,
        bottom: SPARE_EDGE,
        left: EDGE,
        right: SPARE_EDGE,
        header: 0,
        footer: 0,
      },
    },
    children: paragraphs,
  };
}
