/**
 * The pixels and the bytes of a PNG as pngjs reads and writes them, the one file of classic/ that
 * imports pngjs.
 *
 * decoded: the width, the height and the RGBA bytes of a PNG.
 * encoded: the bytes of a PNG with the given pixels.
 *
 * @example const bytes = png.encoded({ width, height, data });
 */
import { PNG } from 'pngjs';

/**
 * @param bytes - the bytes of a PNG file
 * @returns its width and height in pixels, and four bytes per pixel: red, green, blue and alpha
 * @throws when the bytes are no PNG
 */
export function decoded(bytes: Uint8Array) {
  const { width, height, data } = PNG.sync.read(Buffer.from(bytes));
  return { width, height, data };
}

/**
 * @param pixels - the width and height in pixels, and four bytes per pixel in RGBA
 * @returns the bytes of the PNG
 */
export function encoded({
  width,
  height,
  data,
}: {
  width: number;
  height: number;
  data: Uint8Array;
}) {
  const png = new PNG({ width, height });
  png.data = Buffer.from(data);
  return PNG.sync.write(png);
}
