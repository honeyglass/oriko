/**
 * The entries of a ZIP archive as jszip reads and writes them, the one file of core/ that imports
 * jszip.
 *
 * unzipped: the bytes of each entry by its path, in the order of the archive.
 * zipped: the bytes of an archive that holds the given entries, all with one date.
 *
 * A folder entry holds no bytes, so unzipped leaves it out and zipped adds none.
 *
 * @example const entries = await unzipped(docx);
 */
import JSZip from 'jszip';

/**
 * @param bytes - the ZIP archive
 * @returns the bytes of each entry by its path inside the archive, in the order of the archive
 * @throws when the bytes are no ZIP archive
 */
export async function unzipped(bytes: Uint8Array) {
  const archive = await JSZip.loadAsync(bytes);
  const entries = new Map<string, Uint8Array>();
  for (const [name, entry] of Object.entries(archive.files)) {
    if (entry.dir) continue;
    entries.set(name, await entry.async('uint8array'));
  }
  return entries;
}

/**
 * @param entries - the bytes of each entry by its path inside the archive, in the order to write
 * @param date - the date of every entry
 * @returns the bytes of the archive, every entry deflated
 */
export async function zipped(entries: Map<string, Uint8Array>, date: Date) {
  const archive = new JSZip();
  for (const [name, bytes] of entries) archive.file(name, bytes, { date, createFolders: false });
  return archive.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
