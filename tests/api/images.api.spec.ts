import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { squarePhoto } from '#classic';

const RED = [255, 0, 0, 255];
const BLUE = [0, 0, 255, 255];

// A picture whose left half is red and whose right half is blue.
const halves = (width: number, height: number) => {
  const data = new Uint8Array(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel++)
    data.set(pixel % width < width / 2 ? RED : BLUE, pixel * 4);
  return { width, height, data };
};

const png = ({ width, height, data }: ReturnType<typeof halves>) => {
  const image = new PNG({ width, height });
  image.data = Buffer.from(data);
  return PNG.sync.write(image);
};

const pixel = (image: PNG, x: number, y: number) => [
  ...image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 4),
];

// The square PNG squarePhoto answers for the bytes of a picture.
const squared = (bytes: Uint8Array) => {
  const square = squarePhoto(bytes);
  if (Array.isArray(square)) throw new Error(`the picture was refused: ${square[0].code}`);
  return PNG.sync.read(Buffer.from(square));
};

test('cuts the middle square out of a wide photo', () => {
  const square = squared(png(halves(40, 20)));
  assert.deepEqual([square.width, square.height], [20, 20]);
  assert.deepEqual([pixel(square, 0, 0), pixel(square, 19, 19)], [RED, BLUE]);
});

test('shrinks a large photo to 600 pixels', () => {
  const square = squared(png(halves(1300, 1200)));
  assert.deepEqual([square.width, square.height], [600, 600]);
  assert.deepEqual([pixel(square, 0, 300), pixel(square, 599, 300)], [RED, BLUE]);
});

test('reads a JPEG and answers a PNG', () => {
  const photo = jpeg.encode({ ...halves(40, 40), data: Buffer.from(halves(40, 40).data) }, 90).data;
  const square = squared(photo);
  assert.deepEqual([square.width, square.height], [40, 40]);
});

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const chunk = (type: string, data: Buffer) => {
  const named = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(named));
  return Buffer.concat([length, named, crc]);
};

// A PNG whose rows hold the samples as the file stores them, each row behind filter 0, with the
// chunks of `extra`, such as PLTE and tRNS, in their order; interlace 1 is Adam7.
const built = (
  [width, height, depth, colorType, interlace = 0]: number[],
  rows: number[][],
  extra: [string, number[]][] = [],
) => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([depth, colorType, 0, 0, interlace], 8);
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    ...extra.map(([type, data]) => chunk(type, Buffer.from(data))),
    chunk('IDAT', deflateSync(Buffer.from(rows.flatMap(row => [0, ...row])))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

const RGBA = [1, 1, 8, 6];

const answered = (bytes: Uint8Array) => {
  const answer = squarePhoto(bytes);
  return Array.isArray(answer) ? answer.map(issue => issue.code) : 'stored';
};

// Each kind becomes red, green, blue and alpha of 8 bits: a palette index its color, gray three
// channels, a missing alpha 255, the color tRNS names all zero, and another depth v * 255 / max.
test('reads a PNG of each color type and depth to 8 bits of red, green, blue and alpha', () => {
  const palette: [string, number[]][] = [
    ['PLTE', [255, 0, 0, 0, 0, 255]],
    ['tRNS', [128]],
  ];
  const cases: [Buffer, number[]][] = [
    [built([1, 1, 1, 0], [[0b1000_0000]]), [255, 255, 255, 255]],
    [built([1, 1, 4, 0], [[0x60]], [['tRNS', [0, 5]]]), [102, 102, 102, 255]],
    [built([1, 1, 4, 0], [[0x50]], [['tRNS', [0, 5]]]), [0, 0, 0, 0]],
    [built([1, 1, 16, 0], [[0x12, 0x34]]), [18, 18, 18, 255]],
    [built([1, 1, 8, 4], [[200, 100]]), [200, 200, 200, 100]],
    [built([1, 1, 16, 2], [[0xff, 0xff, 0x80, 0x00, 0x00, 0x01]]), [255, 128, 0, 255]],
    [built([1, 1, 8, 2], [[10, 20, 30]], [['tRNS', [0, 10, 0, 20, 0, 30]]]), [0, 0, 0, 0]],
    [built(RGBA, [[10, 20, 30, 40]]), [10, 20, 30, 40]],
    [built([1, 1, 2, 3], [[0b0000_0000]], palette), [255, 0, 0, 128]],
    [built([1, 1, 2, 3], [[0b0100_0000]], palette), [0, 0, 255, 255]],
  ];
  assert.deepEqual(
    cases.map(([bytes]) => pixel(squared(bytes), 0, 0)),
    cases.map(([, rgba]) => rgba),
  );
});

// pngjs read these, most of them though the PNG standard forbids them, and the photo keeps that
// answer: a PLTE in gray means nothing, two PLTE join, a gray tRNS names its first value, tRNS in
// a PNG with alpha means nothing, a second IHDR replaces the first, gAMA changes no pixel, and an
// ancillary chunk is skipped unchecked and never inflated.
test('reads the chunks of a PNG as pngjs read them', () => {
  const textAt = (file: Buffer) => file.indexOf('tEXt') + 4 + 'a\0b'.length;
  const text = built(RGBA, [[10, 20, 30, 40]], [['tEXt', [...Buffer.from('a\0b')]]]);
  text[textAt(text)] ^= 0xff;
  const gray = [0, 0, 0, 1, 0, 0, 0, 1, 8, 0, 0, 0, 0];
  const cases: [Buffer, number[]][] = [
    [built(RGBA, [[7]], [['IHDR', gray]]), [7, 7, 7, 255]],
    [built(RGBA, [[10, 20, 30, 40]], [['gAMA', [0, 0, 0xb1, 0x8f]]]), [10, 20, 30, 40]],
    [built([1, 1, 8, 0], [[1]], [['PLTE', [10, 20, 30, 40, 50, 60]]]), [1, 1, 1, 255]],
    [
      built(
        [1, 1, 8, 3],
        [[1]],
        [
          ['PLTE', [1, 2, 3]],
          ['PLTE', [4, 5, 6, 7, 8, 9]],
        ],
      ),
      [4, 5, 6, 255],
    ],
    [built([1, 1, 8, 0], [[7]], [['tRNS', [0, 7, 0, 9]]]), [0, 0, 0, 0]],
    [built([1, 1, 8, 4], [[200, 100]], [['tRNS', [0, 200]]]), [200, 200, 200, 100]],
    [built(RGBA, [[10, 20, 30, 40]], [['tRNS', [0, 10, 0, 20, 0, 30]]]), [10, 20, 30, 40]],
    [
      built(RGBA, [[10, 20, 30, 40]], [['iCCP', [...Buffer.from('p\0\0'), 1, 2, 3]]]),
      [10, 20, 30, 40],
    ],
    [text, [10, 20, 30, 40]],
  ];
  assert.deepEqual(
    cases.map(([bytes]) => pixel(squared(bytes), 0, 0)),
    cases.map(([, rgba]) => rgba),
  );
});

// The seven passes of Adam7 here: pixel (0, 0) alone, then (1, 0), then the row y = 1.
test('reads an interlaced PNG pass by pass', () => {
  const rows = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15, 16],
  ];
  const square = squared(built([2, 2, 8, 6, 1], rows));
  assert.deepEqual(
    [pixel(square, 0, 0), pixel(square, 1, 0), pixel(square, 0, 1), pixel(square, 1, 1)],
    [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ],
  );
});

// The PNG standard forbids a width of 0; pngjs read one, and the photo became an empty PNG. Image
// data that inflates past the rows its header declares is refused at once, so a file of 2 kB
// never unpacks to gigabytes, interlaced or not.
test('refuses what pngjs refused, a PNG of width 0, and image data past its rows', () => {
  const checksum = built(RGBA, [[10, 20, 30, 40]], [['gAMA', [0, 0, 0xb1, 0x8f]]]);
  checksum[checksum.indexOf('gAMA') + 8] ^= 0xff;
  const answers = [
    answered(built([1, 1, 2, 3], [[0b1100_0000]], [['PLTE', [255, 0, 0, 0, 0, 255]]])),
    answered(built([1, 1, 8, 3], [[0]])),
    answered(built([1, 1, 8, 2], [[7, 50, 60]], [['tRNS', [0, 7]]])),
    answered(built(RGBA, [[10, 20, 30, 40]], [['gAMA', [0, 1]]])),
    answered(checksum),
    answered(built(RGBA, [[10, 20, 30, 40]], [['ABCD', [1]]])),
    answered(built(RGBA, [[10, 20, 30, 40]]).subarray(0, -12)),
    answered(built([1, 1, 3, 0], [[0]])),
    answered(built([0, 5, 8, 6], [[], [], [], [], []])),
    answered(built(RGBA, [new Array(2_000_000).fill(0)])),
    answered(built([1, 1, 8, 6, 1], [new Array(2_000_000).fill(0)])),
  ];
  assert.deepEqual(answers, new Array(11).fill(['PHOTO_UNREADABLE']));
});

// pngjs read it; fast-png 8.0.0 reads Adam7 below 8 bits as if each sample took a byte.
test('refuses an interlaced PNG below 8 bits', () => {
  assert.deepEqual(answered(built([1, 1, 1, 0, 1], [[0b1000_0000]])), ['PHOTO_UNREADABLE']);
});
