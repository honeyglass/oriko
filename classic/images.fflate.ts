/**
 * The size of zlib data once inflated, as fflate inflates it, the one file of classic/ that imports
 * fflate.
 *
 * inflatedSize: how many bytes the data inflates to, refused past a limit.
 *
 * Deflate packs about 1000 bytes into one, so a small file can inflate to gigabytes. The data goes
 * in INFLATE_STEP bytes at a time, and the count stops at the first push past the limit, so
 * neither the time nor the memory grows past it.
 *
 * @example const size = inflatedSize(idat, expected);
 */
import { Unzlib } from 'fflate';
import { INFLATE_STEP } from './limits.ts';

/**
 * @param parts - the zlib data, in the parts it came in
 * @param most - the most bytes it may inflate to
 * @returns how many bytes it inflates to
 * @throws when it inflates past `most`, or is no zlib data
 */
export function inflatedSize(parts: Uint8Array[], most: number) {
  let size = 0;
  const stream = new Unzlib(chunk => {
    size += chunk.length;
    if (size > most) throw new Error(`the image data inflates past ${most} bytes`);
  });
  for (const part of parts) {
    for (let at = 0; at < part.length; at += INFLATE_STEP)
      stream.push(part.subarray(at, at + INFLATE_STEP));
  }
  stream.push(new Uint8Array(0), true);
  return size;
}
