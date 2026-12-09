// The unpacking stops only past its limit, never at it, so an entry one byte longer than the limit
// comes back longer than the limit. textOf's limit falls inside a chunk of jszip; only here does a
// chunk end right on the limit.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import JSZip from 'jszip';
import { entryOf } from '../../read/sources.jszip.ts';

// jszip hands a stored entry on in chunks of 16 KiB.
const LIMIT = 16_384;

const stored = async (size: number) => {
  const archive = new JSZip();
  archive.file('entry', new Uint8Array(size));
  return archive.generateAsync({ type: 'uint8array', compression: 'STORE' });
};

test('answers an entry of the limit whole, and one a byte longer as longer than the limit', async () => {
  const answers = [
    await entryOf(await stored(LIMIT), 'entry', LIMIT),
    await entryOf(await stored(LIMIT + 1), 'entry', LIMIT),
  ];
  assert.deepEqual(
    answers.map(bytes => bytes?.length),
    [16_384, 16_385],
  );
});
