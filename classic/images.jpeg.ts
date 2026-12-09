/**
 * The pixels of a JPEG as jpeg-js reads them, the one file of classic/ that imports jpeg-js.
 *
 * decoded: the width, the height and the RGBA bytes of a JPEG.
 *
 * @example const pixels = jpeg.decoded(bytes);
 */
import jpeg from 'jpeg-js';

/**
 * @param bytes - the bytes of a JPEG file
 * @returns its width and height in pixels, and four bytes per pixel: red, green, blue and alpha
 * @throws when the bytes are no JPEG
 */
export function decoded(bytes: Uint8Array) {
  const { width, height, data } = jpeg.decode(bytes, { useTArray: true });
  return { width, height, data };
}
