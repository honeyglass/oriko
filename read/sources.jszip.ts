/**
 * The entries of a ZIP archive as jszip reads them, the one file of read/ that imports jszip.
 *
 * entryOf: the bytes of one entry, unpacked up to a limit, or null when the archive holds no such
 * entry.
 *
 * jszip's documentation names internalStream, the stream of an entry's bytes as they unpack, but
 * its index.d.ts leaves it out, so this file declares it. The stream needs nothing of Node.
 *
 * @example const xml = await entryOf(bytes, DOCUMENT, READ_LIMITS.documentBytes);
 */
import JSZip from 'jszip';

declare module 'jszip' {
  interface JSZipObject {
    internalStream(type: 'uint8array'): JSZipStreamHelper<Uint8Array>;
  }
}

/**
 * @param bytes - the ZIP archive
 * @param name - the path of the entry inside the archive
 * @param limit - the most bytes to unpack
 * @returns the entry's bytes, at most one chunk past the limit when it holds more; null when the
 *   archive holds no such entry
 * @throws when the bytes are no ZIP archive, or the entry does not unpack
 */
export async function entryOf(bytes: Uint8Array, name: string, limit: number) {
  const archive = await JSZip.loadAsync(bytes);
  const entry = archive.file(name);
  return entry === null ? null : unpacked(entry.internalStream('uint8array'), limit);
}

// The stream starts paused; it runs to its end, or pauses one chunk past the limit. The pause
// stops no chunk jszip has already queued, so each one past the limit is left alone.
function unpacked(stream: JSZip.JSZipStreamHelper<Uint8Array>, limit: number) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let total = 0;
    stream
      .on('data', chunk => {
        if (total > limit) return;
        chunks.push(chunk);
        total += chunk.length;
        if (total <= limit) return;
        stream.pause();
        resolve(joined(chunks, total));
      })
      .on('end', () => resolve(joined(chunks, total)))
      .on('error', reject)
      .resume();
  });
}

function joined(chunks: Uint8Array[], total: number) {
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return bytes;
}
