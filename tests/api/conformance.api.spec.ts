/**
 * The tool oriko keeps the Agent DX rules that adx's test kit probes, its skill among them.
 *
 * Each probe runs in the process of the test, in a fresh data folder that holds the reference
 * CV 'jane' and the profiles 'acme' and 'broken', and in a working directory that holds the
 * picture `me.png` of the example of photo set. The example of read names a file of the package
 * relative to its root, so the test runs there; the program itself, which the kit starts in an
 * empty working directory, is not probed.
 *
 * @example node --test tests/api/conformance.api.spec.ts
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { conformance, fake } from '@honeyglass/adx/test';
import { oriko } from '../../cli/oriko.ts';
import { web } from '../../read/sources.ts';
import { seed } from '../utils/cli.ts';
import { photo } from '../utils/fixture.ts';

const home = mkdtempSync(join(tmpdir(), 'oriko-seed-'));
seed(home);
const here = mkdtempSync(join(tmpdir(), 'oriko-here-'));
writeFileSync(join(here, 'me.png'), photo());

const samples = { seed: { home, here }, skillFile: '.claude/skills/oriko/SKILL.md' };

// The fake of the web lets the kit see what a dry run sends; no example names an address.
test('oriko keeps the agent rules', t =>
  conformance(t, oriko, { ...samples, fakes: [fake(web, {})] }));
