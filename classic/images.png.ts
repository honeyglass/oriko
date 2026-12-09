/**
 * The bytes of a PNG as pngjs writes them, the one file of classic/ that imports pngjs.
 *
 * encoded: the bytes of a PNG with the given pixels.
 *
 * pngjs reads only from a Buffer, a name only Node declares, so images.fastpng.ts reads a PNG;
 * writing fills the pixels pngjs allocates, which needs no such name.
 *
 * @example const bytes = png.encoded({ width, height, data });
 */
import { PNG } from 'pngjs';

/**
 * @param pixels - the width and height in pixels, and four bytes per pixel in RGBA
 * @returns the bytes of the PNG, as a plain view over the ones pngjs wrote
 * @throws when the width or the height is 0, since pngjs then allocates no pixels
 */
export function encoded({
  width,
  height,
  data,
}: {
  width: number;
  height: number;
  data: Uint8Array;
}): Uint8Array {
  const png = new PNG({ width, height });
  png.data.set(data);
  const written = PNG.sync.write(png);
  return new Uint8Array(written.buffer, written.byteOffset, written.byteLength);
}
