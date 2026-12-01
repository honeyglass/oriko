/**
 * The tool oriko and the program bin/oriko.ts keep the Agent DX rules that adx's test kit probes.
 *
 * Each probe runs in a fresh data folder that holds the reference CV 'jane' and the profiles
 * 'acme' and 'broken', and in a working directory that holds the picture `me.png` of the example
 * of photo set and the posting the example of read names. read resolves that relative path
 * against the working directory of the process: the tool runs in the process of the test, in the
 * repository's root, and the program in the working directory the kit fills from the seed of
 * `here`.
 *
 * @example node --test tests/api/conformance.api.spec.ts
 */
import { cpSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { conformance, fake } from '@honeyglass/adx/test';
import { oriko } from '../../cli/oriko.ts';
import { web } from '../../read/sources.ts';
import { seed } from '../utils/cli.ts';
import { photo } from '../utils/fixture.ts';

const home = mkdtempSync(join(tmpdir(), 'oriko-seed-'));
seed(home);
const here = mkdtempSync(join(tmpdir(), 'oriko-here-'));
writeFileSync(join(here, 'me.png'), photo());
// The posting of the example of read, read/documents.ts.
const POSTING = 'examples/showcase/go-e-senior-backend/posting.md';
cpSync(fileURLToPath(new URL(`../../${POSTING}`, import.meta.url)), join(here, POSTING));
const PROGRAM = fileURLToPath(new URL('../../bin/oriko.ts', import.meta.url));

const samples = { seed: { home, here }, skillFile: '.claude/skills/oriko/SKILL.md' };

// The fake of the web lets the kit see what a dry run sends; no example names an address.
test('oriko keeps the agent rules', t =>
  conformance(t, oriko, { ...samples, fakes: [fake(web, {})] }));

// The kit refuses a fake of the public remote web for a program it starts (W81), so this probe
// counts no send of a dry run; the tool's does.
test('the program keeps them too', t => conformance(t, ['node', PROGRAM], samples));
