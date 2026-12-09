/**
 * The terminal .docx as the docx library writes it, the one file of terminal/ that imports docx.
 *
 * docxOf: the bytes docx writes for a document render.ts laid out.
 *
 * Each part of render.types.ts becomes the docx object of the same name, with the values the part
 * holds, and the page holds one section. Nothing here chooses a value.
 *
 * @example const bytes = await stable(await docxOf(document));
 */
import * as docx from 'docx';
import type { Document, Hyperlink, Paragraph, Run } from './render.types.ts';

/**
 * @param document - the document render.ts laid out
 * @returns the bytes docx writes, which core's stable pass fixes
 */
export async function docxOf(document: Document) {
  const { page, children, ...properties } = document;
  return docx.Packer.toBuffer(
    new docx.Document({
      ...properties,
      sections: [{ properties: { page }, children: children.map(paragraphOf) }],
    }),
  );
}

function paragraphOf(paragraph: Paragraph) {
  const { children, ...options } = paragraph;
  return new docx.Paragraph({ ...options, children: children.map(childOf) });
}

const childOf = (child: Run | Hyperlink) =>
  child.kind === 'run' ? runOf(child) : hyperlinkOf(child);

function runOf(run: Run) {
  const { kind: _, ...options } = run;
  return new docx.TextRun(options);
}

const hyperlinkOf = (hyperlink: Hyperlink) =>
  new docx.ExternalHyperlink({ link: hyperlink.link, children: hyperlink.children.map(runOf) });
