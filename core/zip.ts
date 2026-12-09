/**
 * The last pass over a .docx: the same input gives the same bytes, and Google Docs reads it right.
 *
 * stable: the .docx with fixed dates and ids, and the photo run made 1 pt high.
 *
 * The docx library stamps the build time, numbers drawings with a counter that outlives a
 * build, and gives each link a random id. All three are replaced by values the input fixes.
 *
 * This file decides what changes in the .docx; zip.jszip.ts only unzips its entries and zips
 * them again.
 *
 * @example const bytes = await stable(await Packer.toBuffer(document));
 */
import { DOCUMENT, EPOCH, PROPERTIES, RELATIONS } from './limits.ts';
import { unzipped, zipped } from './zip.jszip.ts';

/**
 * @param docx - the bytes the docx library wrote
 * @returns the bytes of the final file
 */
export async function stable(docx: Uint8Array) {
  const entries = await unzipped(docx);
  const links = linkIds(new TextDecoder().decode(entries.get(DOCUMENT)));
  for (const [name, bytes] of entries) entries.set(name, rewritten(name, bytes, links));
  return zipped(entries, EPOCH);
}

// The ids of the links, in the order the document uses them.
const linkIds = (xml: string) =>
  [...xml.matchAll(/<w:hyperlink[^>]*r:id="([^"]+)"/g)].flatMap(match => match[1] ?? []);

function rewritten(name: string, bytes: Uint8Array, links: string[]) {
  if (name === DOCUMENT)
    return edited(bytes, xml => renumberDrawings(renameLinks(shrinkPhotoRun(xml), links)));
  if (name === RELATIONS) return edited(bytes, xml => renameLinks(xml, links));
  if (name === PROPERTIES) return edited(bytes, fixDates);
  return bytes;
}

// The parts the pass rewrites are XML, read and written back as UTF-8.
const edited = (bytes: Uint8Array, edit: (xml: string) => string) =>
  new TextEncoder().encode(edit(new TextDecoder().decode(bytes)));

// Google Docs sizes a line by the font of its runs. With a 1 pt font on the photo run, the
// timeline below starts right at the photo, not one text descent lower. The photo is the first drawing.
const shrinkPhotoRun = (xml: string) =>
  xml.replace(
    '<w:r><w:drawing>',
    '<w:r><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr><w:drawing>',
  );

function renameLinks(xml: string, links: string[]) {
  let renamed = xml;
  for (const [index, id] of links.entries())
    renamed = renamed.replaceAll(`"${id}"`, `"rIdLink${index + 1}"`);
  return renamed;
}

function renumberDrawings(xml: string) {
  let count = 0;
  return xml.replace(/<wp:docPr id="\d+"/g, () => `<wp:docPr id="${++count}"`);
}

const fixDates = (xml: string) =>
  xml.replace(/(<dcterms:(?:created|modified)[^>]*>)[^<]*/g, `$1${EPOCH.toISOString()}`);
