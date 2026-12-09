/**
 * The classic .docx as the docx library writes it, the one file of classic/ that imports docx.
 *
 * docxOf: the bytes docx writes for a document render.ts laid out.
 *
 * Each part of render.types.ts becomes the docx object of the same name, with the values the part
 * holds; a length in DXA becomes docx's width in DXA. Nothing here chooses a value.
 *
 * @example const bytes = await stable(await docxOf(document));
 */
import * as docx from 'docx';
import type {
  Cell,
  Document,
  Drawing,
  Hyperlink,
  Paragraph,
  Row,
  Run,
  Table,
} from './render.types.ts';

/**
 * @param document - the document render.ts laid out
 * @returns the bytes docx writes, which core's stable pass fixes
 */
export async function docxOf(document: Document) {
  const { defaults, numbering, page, header, footer, children, ...properties } = document;
  const body = children.map(blockOf);
  return docx.Packer.toBuffer(
    new docx.Document({
      ...properties,
      styles: { default: { document: defaults } },
      numbering: { config: numbering },
      sections: [
        {
          properties: { page },
          headers: { default: new docx.Header({ children: header.map(paragraphOf) }) },
          footers: { default: new docx.Footer({ children: footer.map(paragraphOf) }) },
          children: body,
        },
      ],
    }),
  );
}

const blockOf = (block: Paragraph | Table): docx.Paragraph | docx.Table =>
  block.kind === 'paragraph' ? paragraphOf(block) : tableOf(block);

function paragraphOf(paragraph: Paragraph) {
  const { kind: _, children, ...options } = paragraph;
  if (children === undefined) return new docx.Paragraph(options);
  return new docx.Paragraph({ ...options, children: children.map(childOf) });
}

function childOf(child: Run | Drawing | Hyperlink) {
  switch (child.kind) {
    case 'run':
      return runOf(child);
    case 'drawing':
      return drawingOf(child);
    case 'hyperlink':
      return hyperlinkOf(child);
  }
}

function runOf(run: Run) {
  const { kind: _, ...options } = run;
  return new docx.TextRun(options);
}

const drawingOf = (drawing: Drawing) =>
  new docx.ImageRun({
    type: 'png',
    data: drawing.bytes,
    transformation: { width: drawing.width, height: drawing.height },
  });

const hyperlinkOf = (hyperlink: Hyperlink) =>
  new docx.ExternalHyperlink({ link: hyperlink.link, children: hyperlink.children.map(runOf) });

function tableOf(table: Table): docx.Table {
  const { kind: _, width, rows, ...options } = table;
  return new docx.Table({ ...options, width: dxa(width), rows: rows.map(rowOf) });
}

function rowOf(row: Row): docx.TableRow {
  const { children, ...options } = row;
  return new docx.TableRow({ ...options, children: children.map(cellOf) });
}

function cellOf(cell: Cell): docx.TableCell {
  const { children, width, ...options } = cell;
  return new docx.TableCell({ ...options, width: dxa(width), children: children.map(blockOf) });
}

const dxa = (size: number) => ({ size, type: docx.WidthType.DXA });
