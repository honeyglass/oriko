/**
 * The pixels of a PNG as fast-png reads them, the one file of classic/ that imports fast-png.
 *
 * decoded: the width, the height and the RGBA bytes of a PNG.
 *
 * The chunks are read here as pngjs read them, so fast-png inflates no more than the header
 * declares: images.fflate.ts first counts the image data against the size of its rows, and
 * fast-png gets only IHDR, IDAT and IEND, so no other compressed chunk is ever inflated. fast-png
 * undoes the filters; this file widens every pixel to four channels of 8 bits, as pngjs did.
 *
 * @example const pixels = fastPng.decoded(bytes);
 */
import { decode } from 'fast-png';
import type { DecodedPng } from 'fast-png';
import { inflatedSize } from './images.fflate.ts';
import { ADAM7, CHANNELS, PNG_SIGNATURE } from './limits.ts';

type Header = {
  width: number;
  height: number;
  depth: number;
  colorType: number;
  interlaced: boolean;
};

/** What the chunks of a PNG say: `named` is the color tRNS names in a gray or an RGB PNG. */
type Chunks = {
  header: Header;
  palette: number[][];
  named: number[] | undefined;
  idat: Uint8Array[];
  kept: Uint8Array[];
};

/**
 * @param bytes - the bytes of a PNG file
 * @returns its width and height in pixels, and four bytes per pixel: red, green, blue and alpha
 * @throws for what pngjs refused, for image data that inflates past the size of its rows, and
 * for an interlaced PNG below 8 bits
 */
export function decoded(bytes: Uint8Array) {
  const png = chunksOf(bytes);
  const { interlaced, depth } = png.header;
  // fast-png 8.0.0 reads such a PNG as if each sample took a byte, so its pixels come out wrong
  if (interlaced && depth < 8) throw new Error('an interlaced PNG below 8 bits');
  if (inflatedSize(png.idat, imageSize(png.header)) === 0) throw new Error('no image data');
  // the checksums of the chunks it gets were checked here
  const pixels = decode(pngOf(png.kept), { checkCrc: false });
  return { width: pixels.width, height: pixels.height, data: widened(pixels, png) };
}

// The chunks up to IEND, the first of them IHDR.
function chunksOf(bytes: Uint8Array): Chunks {
  if (PNG_SIGNATURE.some((byte, at) => bytes[at] !== byte)) throw new Error('no PNG signature');
  const first = chunkAt(bytes, PNG_SIGNATURE.length);
  if (first.type !== 'IHDR') throw new Error('the PNG starts without IHDR');
  const header = headerOf(checked(first.chunk));
  const png: Chunks = { header, palette: [], named: undefined, idat: [], kept: [first.chunk] };
  let at = PNG_SIGNATURE.length + first.chunk.length;
  let type = first.type;
  while (type !== 'IEND') {
    const next = chunkAt(bytes, at);
    read(png, next.type, next.chunk);
    type = next.type;
    at += next.chunk.length;
  }
  return png;
}

// One chunk whole: its length, its type, its data and its checksum.
function chunkAt(bytes: Uint8Array, at: number) {
  if (at + 12 > bytes.length) throw new Error('the PNG ends before IEND');
  const end = at + 12 + viewOf(bytes).getUint32(at);
  if (end > bytes.length) throw new Error('the PNG ends inside a chunk');
  return {
    type: String.fromCharCode(...bytes.subarray(at + 4, at + 8)),
    chunk: bytes.subarray(at, end),
  };
}

// Each chunk pngjs read, with its checksum; IHDR, IDAT and IEND are kept whole for fast-png.
function read(png: Chunks, type: string, chunk: Uint8Array) {
  switch (type) {
    case 'IHDR':
      png.header = headerOf(checked(chunk));
      png.kept.push(chunk);
      return;
    case 'PLTE':
      colorsOf(png, checked(chunk));
      return;
    case 'tRNS':
      transparentOf(png, checked(chunk));
      return;
    case 'gAMA':
      // pngjs read its four bytes, and no pixel used them
      if (checked(chunk).length < 4) throw new Error('gAMA is too short');
      return;
    case 'IDAT':
      if (png.header.colorType === 3 && png.palette.length === 0)
        throw new Error('a palette PNG without PLTE');
      png.idat.push(checked(chunk));
      png.kept.push(chunk);
      return;
    case 'IEND':
      checked(chunk);
      png.kept.push(chunk);
      return;
    default:
      // bit 5 of the first letter set: an ancillary chunk, which pngjs skipped unchecked
      if ((chunk[4] & 0x20) === 0) throw new Error(`the unknown critical chunk ${type}`);
  }
}

// The data of a chunk whose CRC-32 of type and data matches the one it stores.
function checked(chunk: Uint8Array) {
  let crc = 0xffffffff;
  for (let at = 4; at < chunk.length - 4; at++)
    crc = CRC_TABLE[(crc ^ chunk[at]) & 0xff] ^ (crc >>> 8);
  if ((crc ^ 0xffffffff) >>> 0 !== viewOf(chunk).getUint32(chunk.length - 4))
    throw new Error('a chunk with a wrong checksum');
  return chunk.subarray(8, chunk.length - 4);
}

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc;
});

// pngjs took bit depths 1 to 16 with any of the five color types, and Adam7 or no interlacing.
function headerOf(data: Uint8Array): Header {
  if (data.length < 13) throw new Error('IHDR is too short');
  const [depth, colorType, compression, filter, interlace] = data.subarray(8, 13);
  if (![1, 2, 4, 8, 16].includes(depth) || CHANNELS[colorType] === undefined)
    throw new Error(`a PNG of bit depth ${depth} and color type ${colorType}`);
  if (compression !== 0 || filter !== 0 || interlace > 1) throw new Error('an unknown PNG method');
  const view = viewOf(data);
  const [width, height] = [view.getUint32(0), view.getUint32(4)];
  return { width, height, depth, colorType, interlaced: interlace === 1 };
}

// Every PLTE adds its colors to the palette, each opaque until tRNS names its alpha.
function colorsOf(png: Chunks, data: Uint8Array) {
  for (let at = 0; at + 3 <= data.length; at += 3)
    png.palette.push([data[at], data[at + 1], data[at + 2], 255]);
}

// tRNS gives the palette its alphas, or names one gray or one RGB color, and in a PNG with an
// alpha channel means nothing; a tRNS too short for its color, or before PLTE, is refused.
function transparentOf(png: Chunks, data: Uint8Array) {
  const { colorType } = png.header;
  if (colorType === 3) {
    if (png.palette.length === 0 || data.length > png.palette.length)
      throw new Error('tRNS names alphas of colors no PLTE holds');
    data.forEach((alpha, at) => {
      png.palette[at][3] = alpha;
    });
  }
  const view = viewOf(data);
  if (colorType === 0) png.named = [view.getUint16(0)];
  if (colorType === 2) png.named = [view.getUint16(0), view.getUint16(2), view.getUint16(4)];
}

// Each row of each pass behind its filter byte: the size pngjs inflated to.
function imageSize(header: Header) {
  if (!header.interlaced) return header.height * (1 + rowBytes(header.width, header));
  let size = 0;
  for (const { x, y, dx, dy } of ADAM7) {
    const columns = Math.ceil((header.width - x) / dx);
    const rows = Math.ceil((header.height - y) / dy);
    if (columns > 0 && rows > 0) size += rows * (1 + rowBytes(columns, header));
  }
  return size;
}

const rowBytes = (columns: number, { colorType, depth }: Header) =>
  Math.ceil((columns * CHANNELS[colorType] * depth) / 8);

function pngOf(chunks: Uint8Array[]) {
  const bytes = new Uint8Array(PNG_SIGNATURE.length + chunks.reduce((sum, c) => sum + c.length, 0));
  bytes.set(PNG_SIGNATURE);
  let at = PNG_SIGNATURE.length;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return bytes;
}

// By the color type, as pngjs did: a palette index to its color, gray to three channels, a
// missing alpha to opaque, the color tRNS names to all zero, and a depth other than 8 scaled.
// Bit 2 of the color type means color, else gray; bit 4 an alpha channel, the last sample.
function widened({ width, height, depth, data }: DecodedPng, png: Chunks) {
  const { colorType } = png.header;
  const rgba = new Uint8Array(width * height * 4);
  const channels = CHANNELS[colorType];
  const top = 2 ** depth - 1;
  const gray = (colorType & 2) === 0;
  const alpha = (colorType & 4) !== 0;
  for (let y = 0; y < height; y++) {
    const row = depth >= 8 ? y * width * channels : y * rowBytes(width, png.header);
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const first = x * channels;
      if (colorType === 3) {
        rgba.set(colorAt(png.palette, sampleAt(data, depth, row, first)), at);
        continue;
      }
      const red = sampleAt(data, depth, row, first);
      const green = gray ? red : sampleAt(data, depth, row, first + 1);
      const blue = gray ? red : sampleAt(data, depth, row, first + 2);
      if (named(png.named, red, green, blue)) continue;
      rgba[at] = scaled(red, top);
      rgba[at + 1] = scaled(green, top);
      rgba[at + 2] = scaled(blue, top);
      rgba[at + 3] = alpha ? scaled(sampleAt(data, depth, row, first + channels - 1), top) : 255;
    }
  }
  return rgba;
}

function colorAt(palette: number[][], index: number) {
  const color = palette[index];
  if (color === undefined) throw new Error(`index ${index} past the palette`);
  return color;
}

// One sample of a row: a whole element at 8 and 16 bits, else its bits, packed from the left.
function sampleAt(data: ArrayLike<number>, depth: number, row: number, index: number) {
  if (depth >= 8) return data[row + index];
  const bit = index * depth;
  return (data[row + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
}

const named = (color: number[] | undefined, red: number, green: number, blue: number) =>
  color !== undefined &&
  color[0] === red &&
  (color.length === 1 || (color[1] === green && color[2] === blue));

const scaled = (value: number, top: number) =>
  top === 255 ? value : Math.floor((value * 255) / top + 0.5);

const viewOf = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
