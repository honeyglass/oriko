/**
 * The entries of a ZIP archive as jszip reads them, the one file of read/ that imports jszip.
 *
 * entryOf: the bytes of one entry as they unpack, or null when the archive holds no such entry.
 *
 * @example const entry = await entryOf(bytes, DOCUMENT);
 */
import JSZip from 'jszip';

/**
 * @param bytes - the ZIP archive
 * @param name - the path of the entry inside the archive
 * @returns a stream of the entry's bytes as they unpack; null when the archive holds no such entry
 * @throws when the bytes are no ZIP archive
 */
export async function entryOf(bytes: Buffer, name: string) {
  const archive = await JSZip.loadAsync(bytes);
  return archive.file(name)?.nodeStream('nodebuffer') ?? null;
}
