import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { Refused } from '@honeyglass/adx';
import { exit, mock, reply, run } from '@honeyglass/adx/test';
import type { Reply } from '@honeyglass/adx/test';
import { z } from 'zod';
import { oriko } from '../../cli/oriko.ts';
import { assets } from '../../core/home.ts';
import { noText } from '../../read/issues.ts';
import { web } from '../../read/sources.ts';
import { NEW_CV, call, workspace } from '../utils/cli.ts';
import type { Space } from '../utils/cli.ts';
import { docx, pdf } from '../utils/documents.ts';
import { soffice, sofficePaths } from '../../pdf/convert.ts';
import { FIXTURE_URL, photo } from '../utils/fixture.ts';

const tall = (cwd: string) => {
  const path = join(cwd, 'tall.png');
  writeFileSync(path, PNG.sync.write(new PNG({ width: 10, height: 30 })));
  return path;
};

const Planned = z.object({ pages: z.array(z.unknown()) });

test('plan answers the pages of the only CV, and of a profile by its name', async () => {
  const space = workspace();
  const { exitCode, answer } = await call(space, ['plan']);
  assert.deepEqual([exitCode, answer.ok, Planned.parse(answer.result).pages.length], [0, true, 2]);
  const profiled = await call(space, ['plan', '--profile', 'acme']);
  assert.equal(JSON.stringify(profiled.answer.result).includes('freelance'), false);
});

// A CV that does not fit is listed with what keeps it from fitting, never refused; adx answers a
// stored file it cannot read with its own code.
test('cvs lists every CV with its language and whether it fits', async () => {
  const space = workspace();
  const cvs = join(space.home, 'cvs');
  const master = JSON.parse(readFileSync(join(cvs, 'jane.json'), 'utf8'));
  writeFileSync(join(cvs, 'badjson.json'), '{');
  writeFileSync(join(cvs, 'odd.json'), JSON.stringify({ colour: 'red' }));
  writeFileSync(join(cvs, 'sealed.json'), '{}', { mode: 0o000 });
  writeFileSync(join(cvs, 'short.json'), JSON.stringify({ ...master, pages: 1 }));
  writeFileSync(
    join(cvs, 'twice.json'),
    JSON.stringify({ ...master, blocks: [...master.blocks, master.blocks[0]] }),
  );
  // adx lists every entry and follows no link, so a directory and a link are listed and unread.
  mkdirSync(join(cvs, 'directory.json'));
  symlinkSync('jane.json', join(cvs, 'link.json'));
  const { answer } = await call(space, ['cvs']);
  assert.deepEqual(answer.result, {
    items: [
      { name: 'badjson', fits: false, issues: ['STORED_INVALID'] },
      { name: 'directory', fits: false, issues: ['NOT_A_FILE'] },
      { name: 'jane', language: 'en', person: 'Jane Doe', fits: true, pages: 2 },
      { name: 'link', fits: false, issues: ['NOT_A_FILE'] },
      {
        name: 'odd',
        fits: false,
        issues: [
          'INVALID_INPUT',
          'INVALID_INPUT',
          'INVALID_INPUT',
          'INVALID_INPUT',
          'INVALID_INPUT',
          'INVALID_INPUT',
        ],
      },
      { name: 'sealed', fits: false, issues: ['SYSTEM_REFUSED'] },
      { name: 'short', fits: false, issues: ['PAGE_OVERFLOW', 'PAGE_OVERFLOW'] },
      { name: 'twice', fits: false, issues: ['DUPLICATE_ID'] },
    ],
    total: 8,
  });
});

// A profile that does not build is listed with what keeps it from building, never refused;
// adx answers a stored file it cannot read with its own code.
test('profiles lists every profile with its CV and whether it can be built', async () => {
  const space = workspace();
  writeFileSync(join(space.home, 'profiles', 'badjson.json'), '{');
  writeFileSync(join(space.home, 'profiles', 'odd.json'), JSON.stringify({ colour: 'red' }));
  writeFileSync(join(space.home, 'profiles', 'sealed.json'), '{}', { mode: 0o000 });
  // adx lists every entry and follows no link, so a directory and a link are listed and unread.
  mkdirSync(join(space.home, 'profiles', 'directory.json'));
  symlinkSync('acme.json', join(space.home, 'profiles', 'link.json'));
  const { answer } = await call(space, ['profiles']);
  assert.deepEqual(answer.result, {
    items: [
      { name: 'acme', cv: 'jane', fits: true, pages: 2 },
      { name: 'badjson', cv: 'jane', fits: false, issues: ['STORED_INVALID'] },
      { name: 'broken', cv: 'jane', fits: false, issues: ['UNKNOWN_BLOCK'] },
      { name: 'directory', cv: 'jane', fits: false, issues: ['NOT_A_FILE'] },
      { name: 'link', cv: 'jane', fits: false, issues: ['NOT_A_FILE'] },
      { name: 'odd', cv: 'jane', fits: false, issues: ['INVALID_INPUT'] },
      { name: 'sealed', cv: 'jane', fits: false, issues: ['SYSTEM_REFUSED'] },
    ],
    total: 7,
  });
  // With a second CV, a profile without its field cv belongs to none of them.
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const listed = z.object({ items: z.array(z.looseObject({ name: z.string() })) });
  const { items } = listed.parse((await call(space, ['profiles'])).answer.result);
  assert.deepEqual(
    items.find(item => item.name === 'broken'),
    { name: 'broken', fits: false, issues: ['CV_REQUIRED'] },
  );
});

test('init creates a new CV that builds, and the edit commands fill it', async () => {
  const space = workspace();
  assert.equal(
    (await call(space, ['init', '--cv', 'erika', '--input', NEW_CV, '--dry-run'])).exitCode,
    0,
  );
  assert.equal(existsSync(join(space.home, 'cvs', 'erika.json')), false);
  const created = await call(space, ['init', '--cv', 'erika', '--input', '-'], NEW_CV);
  assert.deepEqual(
    [created.exitCode, created.answer.result],
    [
      0,
      {
        cv: { file: 'cvs/erika.json', bytes: 243, replaces: false },
        photo: 'placeholder.png',
        placeholder: { file: 'placeholder.png', bytes: 1983, replaces: false },
      },
    ],
  );
  const stored = JSON.parse(readFileSync(join(space.home, 'cvs', 'erika.json'), 'utf8'));
  assert.equal(stored.person.photo, 'placeholder.png');
  assert.deepEqual(
    readFileSync(join(space.home, 'placeholder.png')),
    readFileSync(fileURLToPath(new URL('../../assets/placeholder.png', import.meta.url))),
  );
  // The placeholder is written once; a second CV names the same file.
  const second = await call(space, ['init', '--cv', 'eva', '--input', NEW_CV]);
  assert.deepEqual(second.answer.result, {
    cv: { file: 'cvs/eva.json', bytes: 243, replaces: false },
    photo: 'placeholder.png',
  });
  // The first photo of a new CV is a new file, so it needs no --replace.
  const photoSet = ['photo', 'set', '--file', tall(space.cwd), '--cv', 'erika'];
  assert.equal((await call(space, photoSet)).exitCode, 0);
  const contact = JSON.stringify({ value: { icon: 'mail', lines: ['erika@example.com'] } });
  assert.equal(
    (await call(space, ['contact', 'add', '--cv', 'erika', '--input', contact])).exitCode,
    0,
  );
  const job = {
    id: 'acme',
    kind: 'job',
    section: 'Berufserfahrung',
    from: '01/2020',
    to: 'heute',
    title: 'Entwicklerin',
    place: 'Köln',
    employer: 'Acme GmbH',
    bullets: [],
  };
  assert.equal(
    (
      await call(space, [
        'block',
        'add',
        '--cv',
        'erika',
        '--input',
        JSON.stringify({ block: job }),
      ])
    ).exitCode,
    0,
  );
  const { answer } = await call(space, ['cvs']);
  assert.deepEqual(
    z
      .object({ items: z.array(z.object({ name: z.string() }).loose()) })
      .parse(answer.result)
      .items.map(cv => cv.name),
    ['erika', 'eva', 'jane'],
  );
  assert.equal((await call(space, ['build', '--cv', 'erika', '--out', 'erika.docx'])).exitCode, 0);
});

test('a CV is chosen by --cv, by the profile, or as the only one', async () => {
  const space = workspace();
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  assert.deepEqual((await call(space, ['plan'])).codes, ['CV_REQUIRED']);
  assert.equal((await call(space, ['plan', '--cv', 'erika'])).exitCode, 0);
  assert.equal((await call(space, ['plan', '--profile', 'acme'])).exitCode, 0);
  assert.deepEqual((await call(space, ['plan', '--profile', 'acme', '--cv', 'erika'])).codes, [
    'CV_MISMATCH',
  ]);
  assert.deepEqual((await call(space, ['plan', '--cv', 'nobody'])).codes, ['NOT_IN_LIST']);
  // An edit picks its CV the same way.
  const edit = ['cv', 'update', '--input', JSON.stringify({ pages: 2 }), '--dry-run'];
  assert.deepEqual((await call(space, edit)).codes, ['CV_REQUIRED']);
  const byProfile = await call(space, [...edit, '--profile', 'acme']);
  assert.equal(Edited.parse(byProfile.answer.result).file, 'cvs/jane.json');
  assert.deepEqual((await call(space, [...edit, '--profile', 'acme', '--cv', 'erika'])).codes, [
    'CV_MISMATCH',
  ]);
  // A refused write stands at the field that named the CV, as a refused read does.
  chmodSync(join(space.home, 'cvs'), 0o555);
  const write = ['cv', 'update', '--input', JSON.stringify({ language: 'de' })];
  const refusedAt = async (argv: string[]) =>
    (await call(space, argv)).answer.issues?.map(issue => [issue.code, issue.path]);
  assert.deepEqual(await refusedAt([...write, '--profile', 'acme']), [
    ['SYSTEM_REFUSED', 'profile'],
  ]);
  assert.deepEqual(await refusedAt([...write, '--cv', 'jane']), [['SYSTEM_REFUSED', 'cv']]);
  chmodSync(join(space.home, 'cvs'), 0o755);
});

// The field that named a CV is where a refusal of its file stands, so the caller sees which value
// to change: --cv, or the profile when only the profile names it, whose step then lists the
// profiles. The same holds for every reader of such a CV: plan, show and its --block, the notes of
// read, and the photo the CV names in build.
test('a CV file stands at --cv when the call names it, else at the profile that names it', async () => {
  const space = workspace();
  const a = join(space.cwd, 'a.md');
  writeFileSync(a, 'Led the move to Go');
  writeFileSync(join(space.home, 'cvs', 'bad.json'), '{');
  writeFileSync(join(space.home, 'profiles', 'p.json'), JSON.stringify({ cv: 'bad' }));
  symlinkSync('jane.json', join(space.home, 'cvs', 'jane.notes.md'));
  writeFileSync(join(space.home, 'profiles', 'q.json'), JSON.stringify({ cv: 'jane' }));
  const master = readFileSync(join(space.home, 'cvs', 'jane.json'), 'utf8');
  const nophoto = master.replace('"cvs/jane.png"', '"cvs/gone.png"');
  writeFileSync(join(space.home, 'cvs', 'nophoto.json'), nophoto);
  writeFileSync(join(space.home, 'profiles', 'np.json'), JSON.stringify({ cv: 'nophoto' }));
  const byProfile = await call(space, ['plan', '--profile', 'p']);
  const byCv = await call(space, ['plan', '--profile', 'p', '--cv', 'bad']);
  assert.deepEqual(
    [byProfile, byCv].map(({ answer }) =>
      answer.issues?.map(issue => [issue.code, issue.path, issue.command]),
    ),
    [
      [['STORED_INVALID', 'profile', `oriko plan --home ${space.home} --profile`]],
      [['STORED_INVALID', 'cv', `oriko plan --profile p --home ${space.home} --cv`]],
    ],
  );
  const build = ['build', '--out', 'x.docx', '--dry-run'];
  const cases: [string[], string, string][] = [
    [['show', '--profile', 'p'], 'STORED_INVALID', 'profile'],
    [['show', '--profile', 'p', '--cv', 'bad'], 'STORED_INVALID', 'cv'],
    [['show', '--profile', 'p', '--block', 'awards'], 'STORED_INVALID', 'profile'],
    [['show', '--profile', 'p', '--cv', 'bad', '--block', 'awards'], 'STORED_INVALID', 'cv'],
    [['read', '--notes', a, '--profile', 'q'], 'NOT_A_FILE', 'profile'],
    [['read', '--notes', a, '--profile', 'q', '--cv', 'jane'], 'NOT_A_FILE', 'cv'],
    [[...build, '--profile', 'np'], 'FILE_NOT_FOUND', 'profile'],
    [[...build, '--profile', 'np', '--cv', 'nophoto'], 'FILE_NOT_FOUND', 'cv'],
  ];
  for (const [argv, code, path] of cases) {
    const { exitCode, answer } = await call(space, argv);
    const [issue] = answer.issues ?? [];
    assert.deepEqual([exitCode, issue?.code, issue?.path], [1, code, path], argv.join(' '));
  }
});

// A missing default directory holds no CV; ORIKO_HOME moves the directory as --home does.
test('plan finds the data directory by --home, by ORIKO_HOME, or holds no CV in a missing one', async () => {
  const space = workspace();
  // NO_CV stands at the data directory, which no field of the call names, and adx ends its message
  // with the directory.
  const missing = JSON.parse((await run(oriko, ['plan'])).stdout);
  const directory = missing.issues?.[0]?.message.replace(
    /^The data directory holds no CV, in /,
    '',
  );
  assert.equal(directory.endsWith('/.oriko'), true, directory);
  assert.deepEqual(missing.issues, [
    {
      code: 'NO_CV',
      path: 'home',
      message: `The data directory holds no CV, in ${directory}`,
      hint: 'Check --home, or create a CV with the command and the fields it needs',
      command: 'oriko init',
    },
  ]);
  const moved = await run(oriko, ['plan'], { env: { ORIKO_HOME: space.home } });
  assert.equal(moved.exitCode, 0);
});

// An issue inside a stored file stands below the field that names the file: cv or profile.
const LONG_ROLE = 'Principal Distributed Systems Engineer and Platform Architect for Logistics';
const TALL = Array.from({ length: 12 }, () => `${'word '.repeat(59)}end`);

// One case per code the check and the page plan raise. An issue the CV alone has stands below
// cv; one the profile brings stands below profile where the profile holds its path.
test('plan refuses what the check and the page plan find, below the file that holds it', async () => {
  const space = workspace();
  const master = JSON.parse(readFileSync(FIXTURE_URL, 'utf8'));
  const [northwind] = master.blocks;
  const blocks = (id: string, change: object) =>
    master.blocks.map((block: { id: string }) =>
      block.id === id ? { ...block, ...change } : block,
    );
  const cvs: Record<string, object> = {
    twice: { ...master, blocks: [northwind, northwind] },
    short: { ...master, pages: 1 },
    bare: { ...master, pages: undefined },
    long: { ...master, person: { ...master.person, role: LONG_ROLE } },
    tall: { ...master, blocks: blocks('northwind', { bullets: TALL }) },
    untitled: { ...master, blocks: blocks('libraries', { title: undefined }) },
  };
  const profiles: Record<string, object> = {
    lines: { blocks: { northwind: { bullets: ['a\nb'] } } },
    flat: { blocks: ['northwind'] },
    role: { person: { role: LONG_ROLE } },
    tall: { blocks: { northwind: { bullets: TALL } } },
    untitled: { blocks: { libraries: { title: null } } },
    added: { blocks: { libraries: { items: ['Gin', 'Nope'] } } },
    raised: { blocks: { 'programming-languages': { items: [{ name: 'Rust', level: 5 }] } } },
    fact: { blocks: { northwind: { employer: 'Elsewhere' } } },
    moved: { order: ['cedar'] },
    note: { blocks: { awards: { items: [{ note: 'x' }] } } },
    dotted: { blocks: { 'a.b': { hidden: true } } },
  };
  for (const [name, cv] of Object.entries(cvs))
    writeFileSync(join(space.home, 'cvs', `${name}.json`), JSON.stringify(cv));
  for (const [name, profile] of Object.entries(profiles))
    writeFileSync(join(space.home, 'profiles', `${name}.json`), JSON.stringify(profile));
  const cases: [string[], string, string, string | undefined][] = [
    [['--cv', 'bare'], 'INVALID_INPUT', 'cv.pages', 'oriko schema master'],
    [
      ['--profile', 'lines'],
      'INVALID_INPUT',
      'profile.blocks.northwind.bullets.0',
      'oriko schema block',
    ],
    // Patches that are no record fail the schema of the profile itself.
    [['--profile', 'flat'], 'INVALID_INPUT', 'profile.blocks', 'oriko schema profile'],
    // A patch item the profile does not hold whole lies in the CV, whose schema is the master's.
    [
      ['--profile', 'note'],
      'INVALID_INPUT',
      'cv.blocks.awards.items.0.title',
      'oriko schema master',
    ],
    [['--cv', 'twice'], 'DUPLICATE_ID', 'cv.blocks.northwind', undefined],
    [['--profile', 'broken'], 'UNKNOWN_BLOCK', 'profile.blocks.nobody', undefined],
    // A key of the profile is one part of the path, a dot in it too.
    [['--profile', 'dotted'], 'UNKNOWN_BLOCK', 'profile.blocks.a.b', undefined],
    [['--cv', 'untitled'], 'UNTITLED_NOT_ALONE', 'cv.blocks.libraries', undefined],
    [['--profile', 'untitled'], 'UNTITLED_NOT_ALONE', 'profile.blocks.libraries', undefined],
    [['--profile', 'added'], 'ITEM_NOT_IN_MASTER', 'profile.blocks.libraries.items', undefined],
    [
      ['--profile', 'raised'],
      'LEVEL_RAISED',
      'profile.blocks.programming-languages.items',
      undefined,
    ],
    [['--profile', 'fact'], 'FACT_CHANGED', 'profile.blocks.northwind.employer', undefined],
    [['--profile', 'moved'], 'JOB_MOVED', 'profile.order', undefined],
    [['--cv', 'long'], 'ROLE_TOO_LONG', 'cv.person.role', undefined],
    [['--profile', 'role'], 'ROLE_TOO_LONG', 'profile.person.role', undefined],
    [['--cv', 'tall'], 'BLOCK_TOO_TALL', 'cv.blocks.northwind', undefined],
    [['--profile', 'tall'], 'BLOCK_TOO_TALL', 'profile.blocks.northwind', undefined],
    [['--cv', 'short'], 'PAGE_OVERFLOW', 'cv.pages', undefined],
  ];
  for (const [options, code, path, command] of cases) {
    const { exitCode, answer } = await call(space, ['plan', ...options, ...cvOf(options)]);
    const [issue] = answer.issues ?? [];
    const named = command === undefined ? [] : [issue?.command];
    const expected = command === undefined ? [] : [command];
    assert.deepEqual(
      [exitCode, issue?.code, issue?.path, ...named],
      [1, code, path, ...expected],
      options.join(' '),
    );
  }
});

// The profiles of the case above name no CV, and the data directory holds several.
const cvOf = (options: string[]) => (options.includes('--profile') ? ['--cv', 'jane'] : []);

// adx lists every entry of the data directory, follows no link, and reads each file with a limit.
test('plan takes only the stored CVs and profiles, and refuses one it cannot read', async () => {
  const space = workspace();
  const outside = join(space.cwd, 'outside.json');
  writeFileSync(outside, readFileSync(join(space.home, 'cvs', 'jane.json')));
  symlinkSync(outside, join(space.home, 'cvs', 'linked.json'));
  symlinkSync(outside, join(space.home, 'profiles', 'linked.json'));
  mkdirSync(join(space.home, 'cvs', 'directory.json'));
  writeFileSync(join(space.home, 'cvs', 'torn.json'), '{"language":');
  writeFileSync(join(space.home, 'profiles', 'big.json'), ' '.repeat(1_000_001));
  const cases: [string[], string, string][] = [
    [['--profile', '../cv'], 'NOT_IN_LIST', 'fix'],
    [['--cv', '../cvs/jane'], 'NOT_IN_LIST', 'fix'],
    [['--cv', 'linked'], 'NOT_A_FILE', 'fix'],
    [['--profile', 'linked', '--cv', 'jane'], 'NOT_A_FILE', 'fix'],
    [['--cv', 'directory'], 'NOT_A_FILE', 'fix'],
    [['--cv', 'torn'], 'STORED_INVALID', 'ask'],
    [['--profile', 'big', '--cv', 'jane'], 'STORED_INVALID', 'ask'],
  ];
  for (const [options, code, action] of cases) {
    const { exitCode, answer, codes } = await call(space, ['plan', ...options]);
    assert.deepEqual([exitCode, answer.action, codes], [1, action, [code]], options.join(' '));
  }
  // Without any profile, the command of the refusal lists none.
  rmSync(join(space.home, 'profiles'), { recursive: true });
  const [none] = (await call(space, ['plan', '--profile', 'acme'])).answer.issues ?? [];
  const command = `oriko plan --home ${space.home} --profile`;
  assert.deepEqual([none?.code, none?.command], ['NOT_IN_LIST', command]);
  const listed = await call(space, command.split(' ').slice(1));
  assert.deepEqual(listed.answer.result, { option: 'profile', values: [] });
});

const Previewed = z.object({ preview: z.string() });
const Built = z.looseObject({ file: z.string(), bytes: z.number(), style: z.string() });

test('preview answers the pages as text', async () => {
  const { exitCode, answer } = await call(workspace(), ['preview', '--profile', 'acme']);
  assert.equal(exitCode, 0);
  assert.equal(Previewed.parse(answer.result).preview.includes('Page 2 of 2'), true);
});

test('preview and the terminal build add the credits with --credits', async () => {
  const space = workspace();
  const { answer } = await call(space, ['preview', '--credits']);
  assert.equal(Previewed.parse(answer.result).preview.includes('MADE WITH'), true);
  const built = await call(space, ['build', '--out', 't.docx', '--style', 'terminal', '--credits']);
  assert.equal(built.exitCode, 0);
});

// The file is derived, so a build replaces it without --replace; a missing directory is created.
test('build writes the .docx, and with --dry-run it writes nothing', async () => {
  const space = workspace();
  assert.equal((await call(space, ['build', '--out', 'out.docx', '--dry-run'])).exitCode, 0);
  assert.equal(existsSync(join(space.cwd, 'out.docx')), false);
  assert.equal((await call(space, ['build', '--out', 'out.docx'])).exitCode, 0);
  assert.equal(readFileSync(join(space.cwd, 'out.docx')).subarray(0, 2).toString(), 'PK');
  const terminal = await call(space, ['build', '--out', 'out.docx', '--style', 'terminal']);
  const { replaces, style } = Built.parse(terminal.answer.result);
  assert.deepEqual([terminal.exitCode, replaces, style], [0, true, 'terminal']);
  assert.equal(statSync(join(space.cwd, 'out.docx')).mode & 0o777, 0o644);
  assert.equal((await call(space, ['build', '--out', 'sub/x.docx'])).exitCode, 0);
  assert.equal(existsSync(join(space.cwd, 'sub', 'x.docx')), true);
  // An absolute path inside the working directory is taken and answered relative to it.
  const absolute = await call(space, ['build', '--out', join(space.cwd, 'abs.docx')]);
  assert.deepEqual([absolute.exitCode, Built.parse(absolute.answer.result).file], [0, 'abs.docx']);
});

// adx follows no link at the target of a write, and build replaces its file without --replace,
// so a link at --out is replaced by the file and the file behind the link stays as it was.
test('build replaces a link at --out, and the file behind it stays', async () => {
  const space = workspace();
  writeFileSync(join(space.cwd, 'real.docx'), 'original', { mode: 0o600 });
  symlinkSync('real.docx', join(space.cwd, 'link.docx'));
  const outside = join(mkdtempSync(join(tmpdir(), 'oriko-out-')), 'outside.docx');
  writeFileSync(outside, 'outside');
  symlinkSync(outside, join(space.cwd, 'out.docx'));
  symlinkSync('nowhere.docx', join(space.cwd, 'dangling.docx'));
  for (const name of ['link.docx', 'out.docx', 'dangling.docx']) {
    const replaced = await call(space, ['build', '--style', 'terminal', '--out', name]);
    assert.deepEqual(
      [replaced.exitCode, lstatSync(join(space.cwd, name)).isSymbolicLink()],
      [0, false],
      name,
    );
  }
  assert.deepEqual(
    [
      readFileSync(join(space.cwd, 'real.docx'), 'utf8'),
      statSync(join(space.cwd, 'real.docx')).mode & 0o777,
      readFileSync(outside, 'utf8'),
      existsSync(join(space.cwd, 'nowhere.docx')),
    ],
    ['original', 0o600, 'outside', false],
  );
});

// The mock of soffice stands in for LibreOffice, so no test needs it installed.
test('build writes a .pdf through LibreOffice, and asks the person when it fails', async () => {
  const space = workspace();
  const failures: [Parameters<typeof mock>[1], string][] = [
    ['missing', 'NOT_INSTALLED'],
    [exit(1, 'Error: source file could not be loaded'), 'CONVERSION_FAILED'],
    ['timeout', 'CONVERSION_FAILED'],
  ];
  for (const [stood, code] of failures) {
    const failed = await call({ ...space, mocks: [mock(soffice, stood)] }, PDF_ARGV);
    assert.deepEqual(
      [failed.exitCode, failed.answer.action, failed.codes, failed.answer.issues?.[0]?.path],
      [1, 'ask', [code], 'out'],
      code,
    );
  }
  assert.equal(existsSync(join(space.cwd, 'cv.pdf')), false);
  const writes = { ...space, mocks: [mock(soffice, { 'cv.pdf': Buffer.from('%PDF-1.7 fake') })] };
  const dry = await call(writes, [...PDF_ARGV, '--style', 'terminal', '--dry-run']);
  assert.equal(Built.parse(dry.answer.result).bytes, 13);
  const built = await call(writes, [...PDF_ARGV, '--style', 'terminal']);
  assert.deepEqual(
    [built.exitCode, Built.parse(built.answer.result).bytes, built.answer.next],
    [0, 13, undefined],
  );
  assert.equal(readFileSync(join(space.cwd, 'cv.pdf'), 'utf8'), '%PDF-1.7 fake');
  const word = await call(space, ['build', '--out', 'cv.docx']);
  assert.equal(Array.isArray(word.answer.next) && word.answer.next.length, 1);
  assert.equal(
    sofficePaths().every(path => /soffice|libreoffice/.test(path)),
    true,
  );
});

const PDF_ARGV = ['build', '--out', 'cv.pdf'];

// The photo is read through the data directory with its byte limit, and only the classic look reads it.
test('build refuses a photo it cannot read or that is no picture', async () => {
  const space = workspace();
  writeFileSync(join(space.home, 'cvs', 'bad.png'), 'not a picture');
  writeFileSync(join(space.home, 'cvs', 'huge.png'), Buffer.alloc(20_000_001));
  const photos = { gone: 'cvs/gone.png', bad: 'cvs/bad.png', huge: 'cvs/huge.png' };
  for (const [name, photo] of Object.entries(photos))
    writeFileSync(
      join(space.home, 'profiles', `${name}.json`),
      JSON.stringify({ cv: 'jane', person: { photo } }),
    );
  const cases: [string, string, string | undefined][] = [
    ['gone', 'FILE_NOT_FOUND', 'profile'],
    ['bad', 'PHOTO_UNREADABLE', 'profile.person.photo'],
    ['huge', 'STORED_INVALID', 'profile'],
  ];
  for (const [profile, code, path] of cases) {
    const argv = ['build', '--profile', profile, '--out', 'p.docx', '--dry-run'];
    const [issue] = (await call(space, argv)).answer.issues ?? [];
    assert.deepEqual([issue?.code, issue?.path], [code, path], profile);
  }
  const terminal = ['build', '--profile', 'gone', '--out', 'p.docx', '--style', 'terminal'];
  assert.equal((await call(space, terminal)).exitCode, 0);
  writeFileSync(join(space.home, 'cvs', 'jane.png'), 'not a picture');
  const [own] = (await call(space, ['build', '--out', 'p.docx'])).answer.issues ?? [];
  assert.deepEqual([own?.code, own?.path], ['PHOTO_UNREADABLE', 'cv.person.photo']);
});

// A photo is kept data: the seed holds cvs/jane.png, so a new one for jane needs --replace.
test('photo set stores the picture as a square PNG for a CV, or for one profile', async () => {
  const space = workspace();
  const source = tall(space.cwd);
  const taken = await call(space, ['photo', 'set', '--file', source]);
  assert.deepEqual([taken.exitCode, taken.codes], [1, ['ALREADY_EXISTS']]);
  const replace = ['photo', 'set', '--file', source, '--replace'];
  assert.equal((await call(space, [...replace, '--dry-run'])).exitCode, 0);
  assert.deepEqual(readFileSync(join(space.home, 'cvs', 'jane.png')), photo());
  const replaced = await call(space, replace);
  const Replaced = z.object({ photo: z.object({ replaces: z.boolean() }) });
  assert.deepEqual(
    [replaced.exitCode, Replaced.parse(replaced.answer.result).photo.replaces],
    [0, true],
  );
  assert.equal(PNG.sync.read(readFileSync(join(space.home, 'cvs', 'jane.png'))).height, 10);
  const first = await call(space, ['photo', 'set', '--file', source, '--profile', 'acme']);
  assert.deepEqual(first.answer.result, {
    photo: { file: 'profiles/acme.png', bytes: 70, replaces: false },
    owner: {
      file: 'profiles/acme.json',
      bytes: 136,
      replaces: true,
      changes: { added: ['person'], changed: [], removed: [], more: 0 },
    },
  });
  assert.equal(PNG.sync.read(readFileSync(join(space.home, 'profiles', 'acme.png'))).width, 10);
  assert.equal(
    readFileSync(join(space.home, 'profiles', 'acme.json'), 'utf8').includes('profiles/acme.png'),
    true,
  );
  assert.equal(
    (await call(space, ['build', '--profile', 'acme', '--out', 'acme.docx'])).exitCode,
    0,
  );
  // A relative path starts at the working directory of the call. A link there is no file, since
  // adx follows a link only on the way into a root.
  const acme = ['photo', 'set', '--profile', 'acme', '--replace', '--file'];
  cpSync(
    fileURLToPath(new URL('../../assets/placeholder.png', import.meta.url)),
    join(space.cwd, 'wide.png'),
  );
  assert.equal((await call(space, [...acme, 'wide.png'])).exitCode, 0);
  assert.equal(PNG.sync.read(readFileSync(join(space.home, 'profiles', 'acme.png'))).width, 300);
  symlinkSync(source, join(space.cwd, 'linked.png'));
  const linked = await call(space, [...acme, join(space.cwd, 'linked.png')]);
  assert.deepEqual([linked.exitCode, linked.codes], [1, ['NOT_A_FILE']]);
});

// The picture lies in the working directory or below the directory of the root files: the home
// directory, or the directory of --files. A step names it from /, so it holds in any directory.
test('photo set reads a picture below the home directory or --files, and nothing outside both', async () => {
  const space = workspace();
  const person = mkdtempSync(join(tmpdir(), 'oriko-person-'));
  mkdirSync(join(person, 'Pictures'));
  const below = join(person, 'Pictures', 'me.png');
  writeFileSync(below, photo());
  const acme = ['photo', 'set', '--profile', 'acme', '--dry-run', '--file'];
  // run() of the test kit keeps the home directory of the call its own, so the program runs here.
  const program = fileURLToPath(new URL('../../bin/oriko.ts', import.meta.url));
  const argv = [program, ...acme, below, '--home', space.home];
  const env = { HOME: person, PATH: process.env['PATH'] ?? '' };
  const fromHome = JSON.parse(
    spawnSync(process.execPath, argv, { cwd: space.cwd, env }).stdout.toString(),
  );
  assert.deepEqual(
    [fromHome.ok, fromHome.next?.[0]?.command],
    [true, `oriko photo set --profile acme --file ${below} --home ${space.home}`],
  );
  const moved = await call(space, [...acme, below, '--files', person]);
  assert.deepEqual(
    [moved.exitCode, moved.answer.next?.[0]?.command],
    [0, `oriko photo set --profile acme --file ${below} --home ${space.home} --files ${person}`],
  );
  const outside = await call(space, [...acme, below]);
  const [refused] = outside.answer.issues ?? [];
  assert.deepEqual([outside.exitCode, refused?.code, refused?.path], [1, 'PATH_OUTSIDE', 'file']);
  mkdirSync(join(space.cwd, 'real'));
  writeFileSync(join(space.cwd, 'real', 'x.png'), photo());
  symlinkSync(join(space.cwd, 'real'), join(space.cwd, 'dirlink'));
  const linked = await call(space, [...acme, 'dirlink/x.png']);
  const [through] = linked.answer.issues ?? [];
  assert.deepEqual([linked.exitCode, through?.code, through?.path], [1, 'NOT_A_DIRECTORY', 'file']);
});

// adx follows no link at the target of a write: a link at the photo is ALREADY_EXISTS, and
// --replace replaces the link itself, so no file behind it changes.
test('photo set replaces a link at the photo only with --replace, and no file behind it', async () => {
  const space = workspace();
  const source = tall(space.cwd);
  mkdirSync(join(space.home, 'store'));
  writeFileSync(join(space.home, 'store', 'jane.png'), photo());
  const stored = readFileSync(join(space.home, 'store', 'jane.png'));
  rmSync(join(space.home, 'cvs', 'jane.png'));
  symlinkSync(join(space.home, 'store', 'jane.png'), join(space.home, 'cvs', 'jane.png'));
  const linked = await call(space, ['photo', 'set', '--file', source]);
  assert.deepEqual([linked.exitCode, linked.codes], [1, ['ALREADY_EXISTS']]);
  assert.equal(lstatSync(join(space.home, 'cvs', 'jane.png')).isSymbolicLink(), true);
  const inside = await call(space, ['photo', 'set', '--file', source, '--replace']);
  assert.deepEqual(
    [
      inside.exitCode,
      lstatSync(join(space.home, 'cvs', 'jane.png')).isSymbolicLink(),
      readFileSync(join(space.home, 'store', 'jane.png')),
    ],
    [0, false, stored],
  );
  const victim = join(space.cwd, 'victim.png');
  writeFileSync(victim, 'untouched');
  symlinkSync(victim, join(space.home, 'profiles', 'acme.png'));
  const out = await call(space, ['photo', 'set', '--file', source, '--profile', 'acme']);
  assert.deepEqual([out.exitCode, out.codes], [1, ['ALREADY_EXISTS']]);
  const replaced = ['photo', 'set', '--file', source, '--profile', 'acme', '--replace'];
  assert.equal((await call(space, replaced)).exitCode, 0);
  assert.deepEqual(
    [
      lstatSync(join(space.home, 'profiles', 'acme.png')).isSymbolicLink(),
      readFileSync(victim, 'utf8'),
    ],
    [false, 'untouched'],
  );
  // A link to a stored file that is no photo is replaced too, and that file stays as it was.
  rmSync(join(space.home, 'cvs', 'jane.png'));
  symlinkSync('../profiles/acme.json', join(space.home, 'cvs', 'jane.png'));
  const acme = readFileSync(join(space.home, 'profiles', 'acme.json'), 'utf8');
  const into = await call(space, ['photo', 'set', '--file', source, '--cv', 'jane', '--replace']);
  assert.deepEqual(
    [into.exitCode, lstatSync(join(space.home, 'cvs', 'jane.png')).isSymbolicLink()],
    [0, false],
  );
  assert.equal(readFileSync(join(space.home, 'profiles', 'acme.json'), 'utf8'), acme);
  // A link that leads nowhere is replaced by the photo.
  rmSync(join(space.home, 'cvs', 'jane.png'));
  symlinkSync('nowhere.png', join(space.home, 'cvs', 'jane.png'));
  const dangling = await call(space, ['photo', 'set', '--file', source, '--replace']);
  assert.deepEqual(
    [dangling.exitCode, lstatSync(join(space.home, 'cvs', 'jane.png')).isSymbolicLink()],
    [0, false],
  );
  assert.equal(existsSync(join(space.home, 'cvs', 'nowhere.png')), false);
});

// A part of the plan that adx refuses leaves the photo and the file that names it as they were.
test('photo set writes nothing when one of its two files is refused', async () => {
  const space = workspace();
  const before = readFileSync(join(space.home, 'profiles', 'acme.json'), 'utf8');
  writeFileSync(join(space.home, 'profiles', 'acme.png'), 'a photo the profile does not name');
  const argv = ['photo', 'set', '--file', tall(space.cwd), '--profile', 'acme'];
  assert.deepEqual((await call(space, argv)).codes, ['ALREADY_EXISTS']);
  assert.equal(readFileSync(join(space.home, 'profiles', 'acme.json'), 'utf8'), before);
});

const Edited = z.object({
  file: z.string(),
  replaces: z.boolean(),
  unchanged: z.literal(true).optional(),
  changes: z.unknown().optional(),
  fits: z.boolean(),
  layout: z.array(z.unknown()),
});

// A dry run answers what the real run writes; an edit that leaves the CV as it is writes nothing.
test('an edit command changes the CV file, and with --dry-run it does not', async () => {
  const space = workspace();
  const master = join(space.home, 'cvs', 'jane.json');
  const before = readFileSync(master, 'utf8');
  const input = JSON.stringify({ id: 'awards' });
  const dry = await call(space, ['block', 'remove', '--input', input, '--dry-run']);
  assert.deepEqual([dry.exitCode, dry.answer.applied], [0, false]);
  assert.equal(readFileSync(master, 'utf8'), before);
  const real = await call(space, ['block', 'remove', '--input', '-'], input);
  assert.deepEqual([real.exitCode, real.answer.applied], [0, true]);
  assert.deepEqual(Edited.parse(real.answer.result), Edited.parse(dry.answer.result));
  assert.equal(readFileSync(master, 'utf8').includes('"awards"'), false);
  assert.equal(
    (await call(space, ['cv', 'update', '--input', JSON.stringify({ language: 'de' })])).exitCode,
    0,
  );
  const edited = readFileSync(master, 'utf8');
  assert.equal(edited.includes('"language": "de"'), true);
  assert.equal(edited, `${JSON.stringify(JSON.parse(edited), null, 2)}\n`);
  const again = await call(space, ['cv', 'update', '--input', JSON.stringify({ language: 'de' })]);
  const { file, replaces, unchanged } = Edited.parse(again.answer.result);
  assert.deepEqual([file, replaces, unchanged], ['cvs/jane.json', false, true]);
  assert.equal(readFileSync(master, 'utf8'), edited);
});

// An edit may make the CV too long: it still stands, and the answer says what no longer fits.
test('an edit that overfills the pages is written, and names no step to build', async () => {
  const space = workspace();
  const { exitCode, answer } = await call(space, ['cv', 'update', '--input', '{"pages":1}']);
  const { fits, layout } = Edited.parse(answer.result);
  assert.deepEqual([exitCode, fits, answer.next], [0, false, undefined]);
  assert.deepEqual(
    z.array(z.looseObject({ code: z.string(), path: z.string() })).parse(layout)[0],
    {
      code: 'PAGE_OVERFLOW',
      path: 'pages',
      message: 'These blocks of the left column land after page 1: campus, freelance, cedar',
      hint: 'Hide or shorten blocks of that column, remove a page pin, or raise "pages"',
    },
  );
  assert.equal(
    readFileSync(join(space.home, 'cvs', 'jane.json'), 'utf8').includes('"pages": 1'),
    true,
  );
});

// With --profile, an edit fits as plan places the CV, the profile applied. A profile that no
// longer fits the edited CV leaves the edit standing and leads to plan, which names the fix.
test('an edit with --profile answers whether the CV fits with the profile', async () => {
  const space = workspace();
  // short hides the blocks of both columns that land after page 1.
  const late = ['campus', 'freelance', 'cedar', 'languages', 'interests', 'awards'];
  const blocks = Object.fromEntries(late.map(id => [id, { hidden: true }]));
  writeFileSync(join(space.home, 'profiles', 'short.json'), JSON.stringify({ cv: 'jane', blocks }));
  const outcome = async (argv: string[]) => {
    const { exitCode, answer } = await call(space, argv);
    const { fits, layout } = Edited.parse(answer.result);
    const codes = z.array(z.object({ code: z.string() })).parse(layout);
    const steps = answer.next?.map(step => step.command);
    return [exitCode, fits, codes.map(found => found.code), steps];
  };
  // Over its pages alone, the CV fits one page with short.
  const shorter = ['cv', 'update', '--input', '{"pages":1}', '--dry-run'];
  assert.deepEqual((await outcome(shorter)).slice(0, 2), [0, false]);
  assert.deepEqual((await outcome([...shorter, '--profile', 'short']))[1], true);
  const fitting = ['block', 'remove', '--profile', 'acme', '--input', '{"id":"awards"}'];
  assert.deepEqual(await outcome(fitting), [
    0,
    true,
    [],
    [
      `oriko preview --profile acme --home ${space.home}`,
      `oriko build --profile acme --home ${space.home}`,
    ],
  ]);
  const hidden = ['block', 'remove', '--profile', 'acme', '--input', '{"id":"freelance"}'];
  assert.deepEqual(await outcome(hidden), [
    0,
    false,
    ['UNKNOWN_BLOCK'],
    [`oriko plan --profile acme --home ${space.home}`],
  ]);
  const master = readFileSync(join(space.home, 'cvs', 'jane.json'), 'utf8');
  assert.equal(master.includes('"freelance"'), false);
  const plan = await call(space, ['plan', '--profile', 'acme']);
  assert.deepEqual(
    plan.answer.issues?.map(found => [found.code, found.path]),
    [['UNKNOWN_BLOCK', 'profile.blocks.freelance']],
  );
});

const Changes = z.object({
  added: z.array(z.string()),
  changed: z.array(z.string()),
  removed: z.array(z.string()),
  more: z.number(),
});
const Master = z.looseObject({
  language: z.string(),
  contact: z.object({ items: z.array(z.looseObject({ lines: z.array(z.string()) })) }),
  blocks: z.array(z.looseObject({ id: z.string() })),
});
type Stored = z.output<typeof Master>;
const blockOf = (cv: Stored, id: string) => cv.blocks.find(block => block.id === id);

// Each edit writes its change into the stored CV and answers the JSON paths it changed.
test('each edit stores its change, and answers what it changed', async () => {
  const cases: [string, object, z.output<typeof Changes>, (cv: Stored) => unknown, unknown][] = [
    [
      'block add',
      { block: { id: 'tools', kind: 'list', section: 'Tools', items: ['Vim'] } },
      { added: ['blocks.15'], changed: [], removed: [], more: 0 },
      cv => blockOf(cv, 'tools')?.items,
      ['Vim'],
    ],
    [
      'block update',
      { id: 'libraries', set: { title: 'Frameworks' } },
      { added: [], changed: ['blocks.9.title'], removed: [], more: 0 },
      cv => blockOf(cv, 'libraries')?.title,
      'Frameworks',
    ],
    [
      'block remove',
      { id: 'awards' },
      { added: [], changed: [], removed: ['blocks.14'], more: 0 },
      cv => blockOf(cv, 'awards'),
      undefined,
    ],
    [
      'block move',
      { id: 'awards', page: 2 },
      { added: ['blocks.14.page'], changed: [], removed: [], more: 0 },
      cv => blockOf(cv, 'awards')?.page,
      2,
    ],
    [
      'item add',
      { block: 'libraries', value: 'Vitest' },
      { added: ['blocks.9.items.5'], changed: [], removed: [], more: 0 },
      cv => blockOf(cv, 'libraries')?.items,
      ['Gin', 'gRPC', 'React', 'Kafka Streams', 'Playwright', 'Vitest'],
    ],
    [
      'item update',
      { block: 'libraries', index: 0, value: 'Echo' },
      { added: [], changed: ['blocks.9.items.0'], removed: [], more: 0 },
      cv => blockOf(cv, 'libraries')?.items,
      ['Echo', 'gRPC', 'React', 'Kafka Streams', 'Playwright'],
    ],
    [
      'item remove',
      { block: 'libraries', index: 4 },
      { added: [], changed: [], removed: ['blocks.9.items.4'], more: 0 },
      cv => blockOf(cv, 'libraries')?.items,
      ['Gin', 'gRPC', 'React', 'Kafka Streams'],
    ],
    [
      'item move',
      { block: 'libraries', index: 1, to: 0 },
      { added: [], changed: ['blocks.9.items.0', 'blocks.9.items.1'], removed: [], more: 0 },
      cv => blockOf(cv, 'libraries')?.items,
      ['gRPC', 'Gin', 'React', 'Kafka Streams', 'Playwright'],
    ],
    [
      'cv update',
      { language: 'de' },
      { added: [], changed: ['language'], removed: [], more: 0 },
      cv => cv.language,
      'de',
    ],
    [
      'contact add',
      { value: { icon: 'mail', lines: ['jane@example.org'] } },
      { added: ['contact.items.5'], changed: [], removed: [], more: 0 },
      cv => cv.contact.items[5]?.lines,
      ['jane@example.org'],
    ],
    [
      'contact update',
      { index: 0, value: { lines: ['Berlin'] } },
      { added: [], changed: ['contact.items.0.lines.0'], removed: [], more: 0 },
      cv => cv.contact.items[0]?.lines,
      ['Berlin'],
    ],
    [
      'contact remove',
      { index: 4 },
      { added: [], changed: [], removed: ['contact.items.4'], more: 0 },
      cv => cv.contact.items.length,
      4,
    ],
    [
      'contact move',
      { index: 1, to: 0 },
      {
        added: ['contact.items.0.lines.1'],
        changed: [
          'contact.items.0.icon',
          'contact.items.0.lines.0',
          'contact.items.1.icon',
          'contact.items.1.lines.0',
        ],
        removed: ['contact.items.1.lines.1'],
        more: 0,
      },
      cv => cv.contact.items.map(item => item.lines[0]),
      [
        'Example Street 1',
        'Germany, Berlin',
        '+49 (0) 30 000 000',
        'jane.doe@example.com',
        'Profile »',
      ],
    ],
  ];
  for (const [command, input, changes, read, expected] of cases) {
    const space = workspace();
    const argv = [...command.split(' '), '--input', JSON.stringify(input)];
    const { exitCode, answer } = await call(space, argv);
    const { result } = z.object({ result: z.object({ changes: Changes }) }).parse(answer);
    const stored = Master.parse(
      JSON.parse(readFileSync(join(space.home, 'cvs', 'jane.json'), 'utf8')),
    );
    assert.deepEqual(
      [exitCode, answer.applied, result.changes, read(stored)],
      [0, true, changes, expected],
      command,
    );
  }
});

// Every check of an edit keeps its code and message; each issue stands at a field of the call.
test('an edit refuses what it cannot do, at the field of the call that names it', async () => {
  const space = workspace();
  const edit = (command: string, input: object) => [
    ...command.split(' '),
    '--input',
    JSON.stringify(input),
  ];
  const job = { id: 'northwind', kind: 'list', section: 'Skills', title: 'X', items: ['a'] };
  const cases: [string[], [string, string | undefined, string][]][] = [
    [
      edit('block add', { block: job }),
      [['DUPLICATE_ID', 'block.id', 'Two blocks have the id northwind']],
    ],
    [
      edit('block add', { block: { ...job, id: 'more', title: undefined, section: 'Awards' } }),
      [
        [
          'UNTITLED_NOT_ALONE',
          'block',
          'The block awards has no title but shares its section with a block next to it',
        ],
        [
          'UNTITLED_NOT_ALONE',
          'block',
          'The block more has no title but shares its section with a block next to it',
        ],
      ],
    ],
    [
      edit('block add', { block: { ...job, id: 'more' }, before: 'nobody' }),
      [['UNKNOWN_BLOCK', 'before', 'No block has the id nobody']],
    ],
    [
      edit('block update', { id: 'libraries', set: { title: 5 } }),
      [['INVALID_INPUT', 'set.title', 'Invalid input: expected string, received number']],
    ],
    [
      edit('block update', { id: 'interests', set: { section: 'Awards' } }),
      [
        [
          'UNTITLED_NOT_ALONE',
          'set',
          'The block interests has no title but shares its section with a block next to it',
        ],
        [
          'UNTITLED_NOT_ALONE',
          'set',
          'The block awards has no title but shares its section with a block next to it',
        ],
      ],
    ],
    [
      edit('block remove', { id: 'nobody' }),
      [['UNKNOWN_BLOCK', 'id', 'No block has the id nobody']],
    ],
    [
      edit('block move', { id: 'awards' }),
      [['NOTHING_TO_DO', undefined, 'The input names no new place for the block']],
    ],
    [
      edit('block move', { id: 'awards', before: 'interests', after: 'interests' }),
      [['BOTH_ANCHORS', 'after', 'The input names two anchors']],
    ],
    [
      edit('block move', { id: 'awards', before: 'northwind' }),
      [
        [
          'OTHER_COLUMN',
          'before',
          'The block awards stands in the right column, the anchor northwind does not; the anchors of the right column: programming-languages, expertise, libraries, strengths, additional-skills, languages, interests',
        ],
      ],
    ],
    [
      edit('item add', { block: 'nobody', value: 'Rust' }),
      [['UNKNOWN_BLOCK', 'block', 'No block has the id nobody']],
    ],
    [
      edit('block add', { block: { ...job, id: 'more' }, before: 'awards', after: 'awards' }),
      [['BOTH_ANCHORS', 'after', 'The input names two anchors']],
    ],
    [
      edit('block add', { block: { ...job, id: 'more' }, after: 'cedar' }),
      [
        [
          'OTHER_COLUMN',
          'after',
          'The block more stands in the right column, the anchor cedar does not; the anchors of the right column: programming-languages, expertise, libraries, strengths, additional-skills, languages, interests, awards',
        ],
      ],
    ],
    [
      edit('block update', { id: 'nobody', set: { title: 'X' } }),
      [['UNKNOWN_BLOCK', 'id', 'No block has the id nobody']],
    ],
    [
      edit('block move', { id: 'nobody', page: 2 }),
      [['UNKNOWN_BLOCK', 'id', 'No block has the id nobody']],
    ],
    [
      edit('item update', { block: 'nobody', index: 0, value: 'Rust' }),
      [['UNKNOWN_BLOCK', 'block', 'No block has the id nobody']],
    ],
    [
      edit('item remove', { block: 'nobody', index: 0 }),
      [['UNKNOWN_BLOCK', 'block', 'No block has the id nobody']],
    ],
    [
      edit('item move', { block: 'nobody', index: 0, to: 1 }),
      [['UNKNOWN_BLOCK', 'block', 'No block has the id nobody']],
    ],
    // An add takes the place after the last item too, which appends.
    [
      edit('item add', { block: 'libraries', value: 'Rust', index: 9 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 9 for this edit; the edit takes the places 0 to 5',
        ],
      ],
    ],
    [
      edit('item update', { block: 'awards', index: 2, value: { note: 'x' } }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 2 for this edit; the edit takes the places 0 to 1',
        ],
      ],
    ],
    [
      edit('item update', { block: 'languages', index: 0, value: { level: 9 } }),
      [['INVALID_INPUT', 'value.level', 'Too big: expected number to be <=5']],
    ],
    [
      edit('item move', { block: 'awards', index: 0, to: 2 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'to',
          'There is no place 2 for this edit; the edit takes the places 0 to 1',
        ],
      ],
    ],
    [
      edit('item remove', { block: 'awards', index: 2 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 2 for this edit; the edit takes the places 0 to 1',
        ],
      ],
    ],
    [
      edit('cv update', { person: { photo: 'cvs/other.png' } }),
      [['INVALID_INPUT', 'person.photo', 'the input has no field photo']],
    ],
    [
      edit('cv update', { language: 'english' }),
      [['INVALID_INPUT', 'language', 'Expected a two-letter language code, such as en or de']],
    ],
    [
      edit('contact add', { value: { icon: 'mail', lines: ['x'] }, index: 9 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 9 for this edit; the edit takes the places 0 to 5',
        ],
      ],
    ],
    [
      edit('contact update', { index: 0, value: { icon: 'fax' } }),
      [
        [
          'INVALID_INPUT',
          'value.icon',
          'Invalid option: expected one of "pin"|"home"|"phone"|"mail"|"globe"',
        ],
      ],
    ],
    [
      edit('contact update', { index: 5, value: { lines: ['x'] } }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 5 for this edit; the edit takes the places 0 to 4',
        ],
      ],
    ],
    [
      edit('contact remove', { index: 5 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'index',
          'There is no place 5 for this edit; the edit takes the places 0 to 4',
        ],
      ],
    ],
    [
      edit('contact move', { index: 0, to: 5 }),
      [
        [
          'INDEX_OUT_OF_RANGE',
          'to',
          'There is no place 5 for this edit; the edit takes the places 0 to 4',
        ],
      ],
    ],
  ];
  for (const [argv, expected] of cases) {
    const { exitCode, answer } = await call(space, argv);
    const issues = z
      .array(z.looseObject({ code: z.string(), path: z.string().optional(), message: z.string() }))
      .parse(answer.issues);
    assert.deepEqual(
      [exitCode, issues.map(issue => [issue.code, issue.path, issue.message])],
      [1, expected],
      argv.join(' '),
    );
  }
});

// What lies in the CV stands below `cv`: a list the edit fills past its limit, a CV that fails
// its own schema, and an issue the CV held before the edit, which an edit may also fix.
test('an edit refuses an issue that lies in the CV below cv', async () => {
  const space = workspace();
  const issueOf = async (argv: string[]) => {
    const [issue] = (await call(space, argv)).answer.issues ?? [];
    return [issue?.code, issue?.path, issue?.command];
  };
  // A CV holds at most 8 contact lines and 40 items per block.
  const path = join(space.home, 'cvs', 'jane.json');
  const master = JSON.parse(readFileSync(path, 'utf8'));
  const line = { icon: 'mail', lines: ['x'] };
  const libraries = { ...master.blocks[9], items: Array.from({ length: 40 }, (_, at) => `L${at}`) };
  const full = {
    ...master,
    contact: { ...master.contact, items: Array.from({ length: 8 }, () => line) },
    blocks: master.blocks.map((block: { id: string }) =>
      block.id === 'libraries' ? libraries : block,
    ),
  };
  writeFileSync(path, JSON.stringify(full));
  assert.deepEqual(await issueOf(['contact', 'add', '--input', JSON.stringify({ value: line })]), [
    'INVALID_INPUT',
    'cv.contact.items',
    'oriko schema master',
  ]);
  assert.deepEqual(
    await issueOf(['item', 'add', '--input', '{"block":"libraries","value":"One more"}']),
    ['INVALID_INPUT', 'cv.blocks.libraries.items', 'oriko schema block'],
  );
  writeFileSync(path, JSON.stringify({ ...master, pages: 0 }));
  assert.deepEqual(await issueOf(['block', 'remove', '--input', '{"id":"awards"}']), [
    'INVALID_INPUT',
    'cv.pages',
    'oriko schema master',
  ]);
  const twice = [...master.blocks, { ...master.blocks.at(-1), section: 'Elsewhere' }];
  writeFileSync(path, JSON.stringify({ ...master, blocks: twice }));
  // The list of CVs does not help with an issue below `cv`, so adx names no command for it.
  assert.deepEqual(await issueOf(['cv', 'update', '--input', '{"pages":3}']), [
    'DUPLICATE_ID',
    'cv.blocks.awards',
    undefined,
  ]);
  // Removing the id removes both blocks, so the edit fixes the CV and passes.
  assert.equal((await call(space, ['block', 'remove', '--input', '{"id":"awards"}'])).exitCode, 0);
});

test('show lists the blocks, and one block in full by its id', async () => {
  const space = workspace();
  const Shown = z.object({ cv: z.string(), blocks: z.array(z.unknown()) });
  const all = Shown.parse((await call(space, ['show'])).answer.result);
  assert.deepEqual([all.cv, all.blocks.length], ['jane', 15]);
  const one = await call(space, ['show', '--block', 'awards']);
  assert.equal(JSON.stringify(one.answer.result).includes('Team Award'), true);
  // --block has a source, so adx refuses an id the CV lacks before show runs.
  assert.deepEqual((await call(space, ['show', '--block', 'nobody'])).codes, ['NOT_IN_LIST']);
  // A CV that fails its schema is refused below cv, with the command of the schema.
  const master = JSON.parse(readFileSync(join(space.home, 'cvs', 'jane.json'), 'utf8'));
  writeFileSync(join(space.home, 'cvs', 'jane.json'), JSON.stringify({ ...master, pages: 0 }));
  const [broken] = (await call(space, ['show'])).answer.issues ?? [];
  assert.deepEqual(
    [broken?.code, broken?.path, broken?.command],
    ['INVALID_INPUT', 'cv.pages', 'oriko schema master'],
  );
});

test('schema answers the accepted input of a command', async () => {
  const { exitCode, answer } = await call(workspace(), ['schema', 'block', 'move']);
  assert.equal(exitCode, 0);
  assert.equal(JSON.stringify(answer.result).includes('"after"'), true);
});

test('every packaged example CV and profile fits and builds', async () => {
  const space = { ...workspace(), home: fileURLToPath(new URL('../../examples', import.meta.url)) };
  const cvs = z
    .object({ items: z.unknown() })
    .parse((await call(space, ['cvs'])).answer.result).items;
  const profiles = z
    .object({ items: z.unknown() })
    .parse((await call(space, ['profiles'])).answer.result).items;
  const List = z.array(z.looseObject({ name: z.string(), fits: z.boolean() }));
  const listed = [...List.parse(cvs), ...List.parse(profiles)];
  assert.deepEqual(
    listed.filter(entry => entry.fits === false),
    [],
  );
  for (const { name } of List.parse(cvs)) {
    assert.equal(
      (await call(space, ['build', '--cv', name, '--out', `${name}.docx`])).exitCode,
      0,
      name,
    );
  }
  for (const { name } of List.parse(profiles)) {
    for (const file of [`${name}.docx`, `${name}-terminal.docx`]) {
      const style = file.endsWith('-terminal.docx') ? 'terminal' : 'classic';
      const built = await call(space, [
        'build',
        '--profile',
        name,
        '--style',
        style,
        '--out',
        file,
      ]);
      assert.equal(built.exitCode, 0, file);
      // The showcase PDFs come from Google Docs, which set these very files; the PDF through
      // LibreOffice is measured against them.
      const showcase = new URL(`../../examples/showcase/${name}/${file}`, import.meta.url);
      assert.deepEqual(readFileSync(join(space.cwd, file)), readFileSync(showcase), file);
    }
  }
});

test('refuses bad input with exit code 1 and the code of the reason', async () => {
  const space = workspace();
  const notes = join(space.cwd, 'notes.txt');
  writeFileSync(notes, 'not a picture');
  const { pages, ...withoutPages } = JSON.parse(readFileSync(FIXTURE_URL, 'utf8'));
  mkdirSync(join(space.cwd, 'broken-home', 'cvs'), { recursive: true });
  writeFileSync(join(space.cwd, 'broken-home', 'cvs', 'broken.json'), JSON.stringify(withoutPages));
  for (const [name, photo] of [
    ['nul', 'cvs/x\u0000.png'],
    ['split', 'cvs/a\nb.png'],
    ['absolute', join(space.home, 'cvs', 'jane.png')],
  ])
    writeFileSync(
      join(space.home, 'profiles', `${name}.json`),
      JSON.stringify({ cv: 'jane', person: { photo } }),
    );
  const cases: [string[], string][] = [
    [['plan', '--profile', 'nul'], 'INVALID_INPUT'],
    [['plan', '--profile', 'split'], 'INVALID_INPUT'],
    [['plan', '--profile', 'absolute'], 'INVALID_INPUT'],
    [['build', '--out', '../out.docx'], 'PATH_OUTSIDE'],
    [['build', '--out', join(space.home, 'out.docx')], 'PATH_OUTSIDE'],
    [['build', '--out', 'out.txt'], 'WRONG_EXTENSION'],
    [['build'], 'INVALID_INPUT'],
    [['build', '--out', 'out.docx', '--style', 'neon'], 'NOT_IN_LIST'],
    [['build', '--out', 'out.docx', '--credits'], 'CREDITS_NEED_TERMINAL'],
    [['init', '--cv', 'erika', '--input', '{broken'], 'INVALID_JSON'],
    [['init', '--cv', 'erika'], 'INVALID_INPUT'],
    [['block', 'remove', '--input', '{broken'], 'INVALID_JSON'],
    [['block', 'remove'], 'INVALID_INPUT'],
    [['block', 'remove', '--cv', 'nobody', '--input', '{"id":"awards"}'], 'NOT_IN_LIST'],
    [
      ['block', 'remove', '--input', '{"id":"awards"}', '--home', join(space.cwd, 'empty-home')],
      'NO_CV',
    ],
    [
      ['block', 'remove', '--input', '{"id":"awards"}', '--home', join(space.cwd, 'broken-home')],
      'INVALID_INPUT',
    ],
    [
      ['item', 'add', '--input', '{"block":"interests","value":"Chess"}', '--home', 'relative'],
      'ROOT_NOT_FOUND',
    ],
    [
      ['block', 'remove', '--input', '{"id":"awards"}', '--home', join(space.cwd, 'badjson-home')],
      'STORED_INVALID',
    ],
    [['paint'], 'UNKNOWN_COMMAND'],
    [['plan', '--color'], 'UNKNOWN_OPTION'],
    [['cvs', '--output', 'pdf'], 'NOT_IN_LIST'],
    [['preview', '--output', 'pdf'], 'NOT_IN_LIST'],
    [['plan', '--home', join(space.cwd, 'missing')], 'ROOT_NOT_FOUND'],
    [['cvs', '--home', 'missing'], 'ROOT_NOT_FOUND'],
    [['cvs', '--home', join(space.cwd, 'empty-home')], 'NO_CV'],
    [['show', '--home', join(space.cwd, 'empty-home')], 'NO_CV'],
    [['show', '--block', 'awards', '--home', join(space.cwd, 'empty-home')], 'NO_CV'],
    [['show', '--home', join(space.cwd, 'badjson-home')], 'STORED_INVALID'],
    [['profiles', '--home', join(space.cwd, 'empty-home')], 'NO_CV'],
    [
      [
        'profile',
        'set',
        '--profile',
        'globex',
        '--order',
        'awards',
        '--home',
        join(space.cwd, 'empty-home'),
      ],
      'NO_CV',
    ],
    [
      [
        'profile',
        'set',
        '--profile',
        'globex',
        '--order',
        'awards',
        '--home',
        join(space.cwd, 'broken-home'),
      ],
      'INVALID_INPUT',
    ],
    [['profile', 'show', '--profile', 'badjson'], 'STORED_INVALID'],
    [['plan', '--home', join(space.cwd, 'broken-home')], 'INVALID_INPUT'],
    [['plan', '--profile', 'nobody'], 'NOT_IN_LIST'],
    [['preview', '--profile', 'nobody'], 'NOT_IN_LIST'],
    [['photo', 'set', '--file', notes, '--profile', '../cv'], 'NOT_IN_LIST'],
    [['init', '--input', NEW_CV], 'INVALID_INPUT'],
    [['init', '--cv', '../evil', '--input', NEW_CV], 'INVALID_INPUT'],
    [['init', '--cv', 'jane', '--input', NEW_CV], 'CV_EXISTS'],
    [['init', '--cv', 'erika', '--input', '{"language":"german"}'], 'INVALID_INPUT'],
    [['photo', 'set'], 'INVALID_INPUT'],
    [['photo', 'set', '--file', join(space.cwd, 'missing.png')], 'FILE_NOT_FOUND'],
    [['photo', 'set', '--file', notes], 'PHOTO_UNREADABLE'],
    [['photo', 'set', '--file', notes, '--profile', 'nobody'], 'NOT_IN_LIST'],
    [['photo', 'set', '--file', notes, '--home', join(space.cwd, 'broken-home')], 'INVALID_INPUT'],
    [['photo', 'set', '--file', notes, '--home', join(space.cwd, 'empty-home')], 'NO_CV'],
    [['photo', 'set', '--file', notes, '--profile', 'badjson'], 'STORED_INVALID'],
  ];
  mkdirSync(join(space.cwd, 'empty-home'));
  writeFileSync(join(space.home, 'profiles', 'badjson.json'), '{');
  mkdirSync(join(space.cwd, 'badjson-home', 'cvs'), { recursive: true });
  writeFileSync(join(space.cwd, 'badjson-home', 'cvs', 'bad.json'), '{');
  for (const [argv, code] of cases) {
    const { exitCode, codes } = await call(space, argv);
    assert.deepEqual([exitCode, codes.slice(0, 1)], [1, [code]], argv.join(' '));
  }
  // photo set checks the stored file before it changes it, and the issue stands below its field.
  const nul = await call(space, ['photo', 'set', '--file', notes, '--profile', 'nul']);
  const [stored] = nul.answer.issues ?? [];
  assert.deepEqual([stored?.code, stored?.path], ['INVALID_INPUT', 'profile.person.photo']);
});

test('an option without a value answers the values it accepts', async () => {
  const space = workspace();
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const values = async (argv: string[]) => (await call(space, argv)).answer;
  assert.deepEqual(await values(['show', '--cv']), {
    ok: true,
    result: { option: 'cv', values: [{ value: 'erika' }, { value: 'jane' }] },
  });
  assert.deepEqual(await values(['read', '--profile']), {
    ok: true,
    result: { option: 'profile', existing: ['acme', 'broken'] },
  });
  assert.deepEqual(await values(['init', '--cv']), {
    ok: true,
    result: { option: 'cv', existing: ['erika', 'jane'] },
  });
  assert.deepEqual(await values(['plan', '--cv']), {
    ok: true,
    result: { option: 'cv', values: [{ value: 'erika' }, { value: 'jane' }] },
  });
  assert.deepEqual(await values(['plan', '--profile']), {
    ok: true,
    result: { option: 'profile', values: [{ value: 'acme' }, { value: 'broken' }] },
  });
  assert.deepEqual(await values(['build', '--style']), {
    ok: true,
    result: { option: 'style', values: [{ value: 'classic' }, { value: 'terminal' }] },
  });
  assert.deepEqual(await values(['item', 'add', '--cv']), {
    ok: true,
    result: { option: 'cv', values: [{ value: 'erika' }, { value: 'jane' }] },
  });
  // oriko alone lists the forms of --output, which every command takes.
  assert.deepEqual(await values(['--output']), {
    ok: true,
    result: {
      option: 'output',
      values: [
        { value: 'text', description: 'text for a person' },
        { value: 'json', description: 'one JSON document for a program' },
      ],
    },
  });
  // The blocks of the stored CV, hidden ones too: the profile acme hides freelance.
  const Blocks = z.object({
    values: z.array(z.object({ value: z.string(), description: z.string() })),
  });
  const blocks = Blocks.parse((await values(['show', '--cv', 'jane', '--block'])).result).values;
  assert.deepEqual(
    [blocks.length, blocks[0], blocks.at(-1)],
    [
      15,
      {
        value: 'northwind',
        description: 'job in Professional Experience: Senior Backend Engineer',
      },
      { value: 'awards', description: 'entries in Awards' },
    ],
  );
  const profiled = Blocks.parse((await values(['show', '--profile', 'acme', '--block'])).result);
  assert.deepEqual(profiled.values, blocks);
  assert.deepEqual((await values(['show', '--cv', 'erika', '--block'])).result, {
    option: 'block',
    values: [],
  });
});

// A free value, such as a path or a JSON input, has no list; the refusal names the option.
test('an option without a value and without a list is refused by its name', async () => {
  const space = workspace();
  const cases: [string[], string][] = [
    [['build', '--out'], 'out'],
    [['plan', '--home'], 'home'],
    [['block', 'add', '--input'], 'input'],
    [['profile', 'set', '--profile', 'globex', '--input'], 'input'],
  ];
  for (const [argv, path] of cases) {
    const { exitCode, answer } = await call(space, argv);
    assert.deepEqual(
      [exitCode, answer.issues?.map(issue => [issue.code, issue.path])],
      [1, [['MISSING_VALUE', path]]],
      argv.join(' '),
    );
  }
  // An empty --home opens no directory, not even the default one.
  const file = join(space.cwd, 'not-a-directory');
  writeFileSync(file, '');
  const { answer } = await call({ ...space, home: file }, ['plan', '--home']);
  assert.deepEqual(
    answer.issues?.map(issue => issue.code),
    ['MISSING_VALUE'],
  );
});

// The command of a refusal answers the values that fix it, so the agent runs it and picks one.
test('a refusal names a command that lists the fitting values, and that command runs', async () => {
  const space = workspace();
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const picture = tall(space.cwd);
  writeFileSync(join(space.cwd, 'job.pdf'), pdf('Senior Go Engineer'));
  // A group, schema and --version answer the same in every data directory, so their commands name
  // none. oriko alone answers by the directory, so its step keeps the one of ORIKO_HOME or --home.
  const cases: [string[], string, string][] = [
    [['schema', '--output', 'pdf'], 'NOT_IN_LIST', 'oriko --output'],
    [['paint'], 'UNKNOWN_COMMAND', `oriko --home ${space.home}`],
    [['paint', '--home', space.home], 'UNKNOWN_COMMAND', `oriko --home ${space.home}`],
    [['--help', '--home', space.home], 'OPTION_BEFORE_COMMAND', `oriko --home ${space.home}`],
    [['--version', '--home', space.home], 'UNKNOWN_OPTION', 'oriko --version'],
    [['block', 'paint'], 'UNKNOWN_COMMAND', 'oriko block'],
    [['schema', '--color'], 'UNKNOWN_OPTION', 'oriko schema'],
    [['schema', 'nope'], 'UNKNOWN_COMMAND', 'oriko schema'],
  ];
  for (const [argv, code, command] of cases) {
    const [issue] = (await call(space, argv)).answer.issues ?? [];
    assert.deepEqual([issue?.code, issue?.command], [code, command], argv.join(' '));
    assert.equal((await call(space, command.split(' ').slice(1))).answer.ok, true, command);
  }
  // The command lists the values of the field, with the --home of the call in it, or it would
  // list the CVs of another data directory.
  const listing: [string[], string, string][] = [
    [['show'], 'CV_REQUIRED', `oriko show --home ${space.home} --cv`],
    [['show', '--cv', 'nobody'], 'NOT_IN_LIST', `oriko show --home ${space.home} --cv`],
    [
      ['read', '--posting', 'job.pdf'],
      'MISSING_OPTION',
      `oriko read --posting ${join(space.cwd, 'job.pdf')} --home ${space.home} --profile`,
    ],
    [
      ['show', '--cv', 'jane', '--block', 'nobody'],
      'NOT_IN_LIST',
      `oriko show --cv jane --home ${space.home} --block`,
    ],
    [['show', '--block'], 'CV_REQUIRED', `oriko show --home ${space.home} --cv`],
    [['cvs', '--output', 'pdf'], 'NOT_IN_LIST', `oriko --output`],
    [['cvs', '--color'], 'UNKNOWN_OPTION', 'oriko schema cvs'],
    [['init', '--input', NEW_CV], 'INVALID_INPUT', 'oriko schema init'],
    [
      ['init', '--cv', 'jane', '--input', NEW_CV],
      'CV_EXISTS',
      `oriko init --language de --first-name Erika --last-name Muster --role Entwicklerin --home ${space.home} --cv`,
    ],
    [['plan'], 'CV_REQUIRED', `oriko plan --home ${space.home} --cv`],
    [['plan', '--cv', 'nobody'], 'NOT_IN_LIST', `oriko plan --home ${space.home} --cv`],
    [['plan', '--profile', 'nobody'], 'NOT_IN_LIST', `oriko plan --home ${space.home} --profile`],
    [['preview'], 'CV_REQUIRED', `oriko preview --home ${space.home} --cv`],
    [
      ['block', 'remove', '--input', '{"id":"awards"}', '--dry-run'],
      'CV_REQUIRED',
      `oriko block remove --id awards --home ${space.home} --cv`,
    ],
    [
      ['build', '--cv', 'jane', '--out', 'x.docx', '--style', 'neon'],
      'NOT_IN_LIST',
      `oriko build --cv jane --out x.docx --home ${space.home} --style`,
    ],
    [['build'], 'INVALID_INPUT', 'oriko schema build'],
    [
      ['photo', 'set', '--file', picture, '--profile', 'nobody', '--dry-run'],
      'NOT_IN_LIST',
      `oriko photo set --file ${picture} --home ${space.home} --profile`,
    ],
    [
      ['photo', 'set', '--file', picture],
      'CV_REQUIRED',
      `oriko photo set --file ${picture} --home ${space.home} --cv`,
    ],
    [
      ['profile', 'set', '--profile', 'globex', '--order', 'awards'],
      'CV_REQUIRED',
      `oriko profile set --profile globex --order awards --home ${space.home} --cv`,
    ],
    [
      ['profile', 'set', '--profile', 'globex', '--cv', 'nobody'],
      'NOT_IN_LIST',
      `oriko profile set --profile globex --home ${space.home} --cv`,
    ],
    [
      ['profile', 'set', '--profile', 'acme', '--cv', 'jane'],
      'ALREADY_EXISTS',
      `oriko profile set --profile acme --cv jane --home ${space.home} --replace --dry-run`,
    ],
    [['profile', 'set', '--profile', 'globex'], 'NOTHING_TO_STORE', 'oriko schema profile set'],
    [
      ['profile', 'set', '--profile', 'globex', '--input'],
      'MISSING_VALUE',
      'oriko schema profile set',
    ],
    [['profile', 'set', '--input', '{"cv":"jane"}'], 'INVALID_INPUT', 'oriko schema profile set'],
    [
      ['profile', 'show', '--profile', 'nobody'],
      'NOT_IN_LIST',
      `oriko profile show --home ${space.home} --profile`,
    ],
  ];
  for (const [argv, code, command] of listing) {
    const [issue] = (await call(space, [...argv, '--home', space.home])).answer.issues ?? [];
    assert.deepEqual([issue?.code, issue?.command], [code, command], argv.join(' '));
    assert.equal((await call(space, command.split(' ').slice(1))).answer.ok, true, command);
  }
  // Without any profile the command of NOT_IN_LIST lists no name.
  rmSync(join(space.home, 'profiles'), { recursive: true });
  const unknown = ['photo', 'set', '--file', picture, '--profile', 'acme'];
  const [none] = (await call(space, unknown)).answer.issues ?? [];
  const command = `oriko photo set --file ${picture} --home ${space.home} --profile`;
  assert.deepEqual([none?.code, none?.command], ['NOT_IN_LIST', command]);
  const listed = await call(space, command.split(' ').slice(1));
  assert.deepEqual(listed.answer.result, { option: 'profile', values: [] });
});

// NO_CV, UNKNOWN_CV and UNKNOWN_BLOCK lie in core/ and every command raises them; their
// commands lie in cv/: init creates a CV, cvs lists the CVs, show lists the block ids.
test('a missing CV, an unknown CV and an unknown block name init, cvs and show', async () => {
  const space = workspace();
  const empty = join(space.cwd, 'empty-home');
  mkdirSync(empty);
  const picture = tall(space.cwd);
  writeFileSync(join(space.home, 'profiles', 'ghost.json'), JSON.stringify({ cv: 'ghost' }));
  const home = ` --home ${space.home}`;
  const blocksOfJane = `oriko show --cv jane${home} --block`;
  const cases: [string[], string, string, string][] = [
    [['plan'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['preview'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['build', '--out', 'cv.docx'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['cvs'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['show'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['profiles'], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [
      ['profile', 'set', '--profile', 'globex', '--order', 'awards'],
      'NO_CV',
      'home',
      `oriko init --home ${empty}`,
    ],
    [
      ['block', 'remove', '--input', '{"id":"awards"}'],
      'NO_CV',
      'home',
      `oriko init --home ${empty}`,
    ],
    [['photo', 'set', '--file', picture], 'NO_CV', 'home', `oriko init --home ${empty}`],
    [['plan', '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv', `oriko cvs${home}`],
    [['preview', '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv', `oriko cvs${home}`],
    [
      ['build', '--profile', 'ghost', '--out', 'g.docx'],
      'UNKNOWN_CV',
      'profile.cv',
      `oriko cvs${home}`,
    ],
    [['show', '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv', `oriko cvs${home}`],
    [
      ['plan', '--profile', 'broken'],
      'UNKNOWN_BLOCK',
      'profile.blocks.nobody',
      `oriko show --profile broken${home} --block`,
    ],
    [
      ['preview', '--profile', 'broken'],
      'UNKNOWN_BLOCK',
      'profile.blocks.nobody',
      `oriko show --profile broken${home} --block`,
    ],
    [
      ['build', '--cv', 'jane', '--profile', 'broken', '--out', 'b.docx'],
      'UNKNOWN_BLOCK',
      'profile.blocks.nobody',
      `oriko show --cv jane --profile broken${home} --block`,
    ],
    [
      ['block', 'remove', '--cv', 'jane', '--input', '{"id":"nobody"}'],
      'UNKNOWN_BLOCK',
      'id',
      blocksOfJane,
    ],
    [
      ['item', 'add', '--cv', 'jane', '--input', '{"block":"nobody","value":"Go"}'],
      'UNKNOWN_BLOCK',
      'block',
      blocksOfJane,
    ],
    // A profile that is not stored yet stays out of the command, which then lists the CV's blocks.
    [
      ['profile', 'set', '--profile', 'globex', '--input', '{"cv":"jane","blocks":{"nobody":{}}}'],
      'UNKNOWN_BLOCK',
      'blocks.nobody',
      blocksOfJane,
    ],
    [
      [
        'profile',
        'set',
        '--profile',
        'acme',
        '--replace',
        '--input',
        '{"cv":"jane","order":["nobody"]}',
      ],
      'UNKNOWN_BLOCK',
      'order.0',
      `oriko show --cv jane --profile acme${home} --block`,
    ],
  ];
  for (const [argv, code, path, command] of cases) {
    const at = code === 'NO_CV' ? empty : space.home;
    const [issue] = (await call(space, [...argv, '--home', at])).answer.issues ?? [];
    assert.deepEqual(
      [issue?.code, issue?.path ?? '', issue?.command],
      [code, path, command],
      argv.join(' '),
    );
    if (code === 'NO_CV') continue;
    assert.equal((await call(space, command.split(' ').slice(1))).answer.ok, true, command);
  }
  // The step of NO_CV takes the fields of a new CV.
  const created = await call(space, ['init', '--home', empty, '--cv', 'erika', '--input', NEW_CV]);
  assert.equal(created.exitCode, 0);
  // A stored profile of another CV stays out of the command, which lists the blocks of the CV
  // the refused call named.
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const blocksOfErika = `oriko show --cv erika${home} --block`;
  for (const argv of [
    ['profile', 'set', '--profile', 'acme', '--input', '{"cv":"erika","blocks":{"nobody":{}}}'],
    ['profile', 'set', '--profile', 'acme', '--cv', 'erika', '--order', 'nobody', '--replace'],
  ]) {
    const [issue] = (await call(space, [...argv, '--home', space.home])).answer.issues ?? [];
    assert.deepEqual(
      [issue?.code, issue?.command],
      ['UNKNOWN_BLOCK', blocksOfErika],
      argv.join(' '),
    );
  }
  const listed = await call(space, blocksOfErika.split(' ').slice(1));
  assert.deepEqual(listed.answer.result, { option: 'block', values: [] });
});

test('schema answers every command and every schema it lists', async () => {
  const space = workspace();
  const { commands, schemas } = Overview.parse((await call(space, ['schema'])).answer.result);
  const names = [...commands.map(({ command }) => command.replace(/^oriko /, '')), ...schemas];
  assert.equal(names.length, 29);
  for (const name of names)
    assert.equal((await call(space, ['schema', ...name.split(' ')])).answer.ok, true, name);
  // Each command names the fields it cannot run without.
  const required = async (...name: string[]) => {
    const { result } = (await call(space, ['schema', ...name])).answer;
    return Described.parse(result).fields.flatMap(field => (field.required ? [field.field] : []));
  };
  assert.deepEqual(
    [
      await required('plan'),
      await required('build'),
      await required('init'),
      await required('profile', 'set'),
      await required('profile', 'show'),
      await required('read'),
    ],
    [
      [],
      ['out'],
      ['cv', 'language', 'firstName', 'lastName', 'role'],
      ['profile'],
      ['profile'],
      [],
    ],
  );
});

const Overview = z.object({
  commands: z.array(z.object({ command: z.string() })),
  schemas: z.array(z.string()),
});
const Described = z.object({
  fields: z.array(z.object({ field: z.string(), required: z.boolean().optional() })),
});

// An invalid input names the schema that shows the accepted input, and that schema exists.
test('a refusal of an invalid input names the schema command, and it runs', async () => {
  const space = workspace();
  const cases: [string[], string][] = [
    // A missing block lies inside the schema block, so the command shows that schema.
    [['block', 'add', '--input', '{}'], 'oriko schema block'],
    // The kind of the stored block picks the schema, and the command shows the one for all kinds.
    [['block', 'update', '--input', '{"id":"awards","set":{"items":[]}}'], 'oriko schema block'],
    [['item', 'add', '--input', '{"block":"languages","value":"Dutch"}'], 'oriko schema item'],
    [
      ['contact', 'update', '--input', '{"index":0,"value":{"icon":"fax"}}'],
      'oriko schema contact',
    ],
    [['item', 'add', '--input', '{"block":"awards","value":5}'], 'oriko schema item'],
    [['contact', 'add', '--input', '{"value":5}'], 'oriko schema contact'],
    [['init', '--cv', 'erika', '--input', '{}'], 'oriko schema init'],
  ];
  for (const [argv, command] of cases) {
    const [issue] = (await call(space, argv)).answer.issues ?? [];
    assert.deepEqual([issue?.code, issue?.command], ['INVALID_INPUT', command], argv.join(' '));
    assert.equal((await call(space, command.split(' ').slice(1))).answer.ok, true, command);
  }
});

// Nothing a command does not take passes silently, and one answer names every mistake.
test('checks the call against its command and names every mistake at once', async () => {
  const space = workspace();
  const cases: [string[], [string, string | undefined][]][] = [
    [
      ['init'],
      [
        ['INVALID_INPUT', 'cv'],
        ['INVALID_INPUT', 'language'],
        ['INVALID_INPUT', 'firstName'],
        ['INVALID_INPUT', 'lastName'],
        ['INVALID_INPUT', 'role'],
      ],
    ],
    // An unknown option stops the call before its checks name the missing profile.
    [['read', '--posting', 'job.pdf', '--out', 'x.docx'], [['UNKNOWN_OPTION', 'out']]],
    [['cvs', 'extra'], [['UNEXPECTED_ARGUMENT', 'extra']]],
    [['photo', 'set', '--file', 'a.png', 'b.png'], [['UNEXPECTED_ARGUMENT', 'b.png']]],
    [['schema', '--out', 'x.docx'], [['UNKNOWN_OPTION', 'out']]],
    [['schema', '--home', space.home], [['UNKNOWN_OPTION', 'home']]],
    // The value of the root option is no command word, but the option stands before the command.
    [['--home', space.home, 'plan'], [['OPTION_BEFORE_COMMAND', 'home']]],
    [['cvs', '--out', 'x.docx'], [['UNKNOWN_OPTION', 'out']]],
    [['plan', '--out', 'x.docx'], [['UNKNOWN_OPTION', 'out']]],
    [['show', '--cv', 'jane', '--cv', 'jane'], [['REPEATED_OPTION', 'cv']]],
    [['plan', '--cv', 'jane', '--cv', 'jane'], [['REPEATED_OPTION', 'cv']]],
    [['init', '--cv', 'erika', '--dry-run=true'], [['UNEXPECTED_VALUE', 'dry-run']]],
    [['build', '--out', 'x.docx', '--dry-run=true'], [['UNEXPECTED_VALUE', 'dry-run']]],
    // A value outside its list stops the call before the checks of the command run.
    [['build', '--out', 'x.txt', '--style', 'neon', '--credits'], [['NOT_IN_LIST', 'style']]],
    [
      ['build', '--out', 'x.txt', '--credits', '--dry-run'],
      [
        ['WRONG_EXTENSION', 'out'],
        ['CREDITS_NEED_TERMINAL', 'credits'],
      ],
    ],
    [
      ['plan', '--color', '--size'],
      [
        ['UNKNOWN_OPTION', 'color'],
        ['UNKNOWN_OPTION', 'size'],
      ],
    ],
    // --cv lists its values, so the second option without a value is the one refused.
    [['read', '--cv', '--profile'], [['MISSING_VALUE', 'profile']]],
    [
      ['init', '--cv', 'erika', '--input', NEW_CV, '--home', '--dry-run'],
      [['MISSING_VALUE', 'home']],
    ],
    [['bogus', '--cv='], [['UNKNOWN_COMMAND', undefined]]],
    [['photo set', 'a.png'], [['UNKNOWN_COMMAND', undefined]]],
    // A group alone takes no option, so the word after it is no command either.
    [
      ['block', '--input', '{}'],
      [
        ['OPTION_BEFORE_COMMAND', 'input'],
        ['UNKNOWN_COMMAND', undefined],
      ],
    ],
    [['block', '--bogus'], [['OPTION_BEFORE_COMMAND', 'bogus']]],
    // The data directory changes nothing for a group alone, so its option is refused there.
    [['block', '--home', space.home], [['UNKNOWN_OPTION', 'home']]],
    [['--profile'], [['OPTION_BEFORE_COMMAND', 'profile']]],
    [['photo', 'set'], [['INVALID_INPUT', 'file']]],
    [['photo', 'set', '--file', join(space.cwd, 'missing.png')], [['FILE_NOT_FOUND', 'file']]],
  ];
  for (const [argv, expected] of cases) {
    const { exitCode, answer } = await call(space, argv);
    assert.deepEqual(
      [exitCode, answer.issues?.map(issue => [issue.code, issue.path])],
      [1, expected],
      argv.join(' '),
    );
  }
});

// The data directory decides the first steps; the CVs and the profiles stand in cvs and profiles.
test('oriko alone answers where to start, and holds no data of the directory', async () => {
  const space = workspace();
  const { exitCode, answer } = await call(space, []);
  assert.deepEqual(
    [exitCode, Started.parse(answer.result), answer.next?.map(step => step.command)],
    [
      0,
      { name: 'oriko', skill: 'oriko', commands: 24 },
      [`oriko profiles --home ${space.home}`, `oriko read --home ${space.home}`],
    ],
  );
  const empty = await call({ ...space, home: mkdtempSync(join(tmpdir(), 'oriko-empty-')) }, []);
  assert.deepEqual(
    empty.answer.next?.map(step => step.requires),
    [['resume'], ['cv', 'language', 'firstName', 'lastName', 'role']],
  );
});

// The fields a test reads of the start answer; the commands as their number.
const Started = z
  .object({ name: z.string(), skill: z.string(), commands: z.array(z.unknown()) })
  .transform(({ commands, ...rest }) => ({ ...rest, commands: commands.length }));

test('a group alone lists its commands', async () => {
  const space = workspace();
  const cases: [string, string[]][] = [
    ['block', ['block add', 'block update', 'block remove', 'block move']],
    ['item', ['item add', 'item update', 'item remove', 'item move']],
    ['contact', ['contact add', 'contact update', 'contact remove', 'contact move']],
    ['cv', ['cv update']],
    ['photo', ['photo set']],
    ['profile', ['profile set', 'profile show']],
  ];
  for (const [group, expected] of cases) {
    const { exitCode, answer } = await call(space, [group]);
    const { commands } = Overview.pick({ commands: true }).parse(answer.result);
    assert.deepEqual(
      [exitCode, commands.map(({ command }) => command)],
      [0, expected.map(command => `oriko ${command}`)],
      group,
    );
  }
  const [issue] = (await call(space, ['block', 'frobnicate'])).answer.issues ?? [];
  assert.deepEqual([issue?.code, issue?.command], ['UNKNOWN_COMMAND', 'oriko block']);
});

// A wrong directory or file is the caller's to fix, so it is refused with exit 1, never a bug.
test('refuses a directory where a file belongs, and a file where a directory belongs', async () => {
  const space = workspace();
  writeFileSync(join(space.cwd, 'notes.txt'), 'not a directory');
  writeFileSync(join(space.home, 'profiles', 'ghost.json'), JSON.stringify({ cv: 'ghost' }));
  writeFileSync(join(space.cwd, 'huge.png'), Buffer.alloc(20_000_001));
  writeFileSync(join(space.cwd, 'locked.png'), 'no one may read this', { mode: 0o000 });
  mkdirSync(join(space.cwd, 'flat'));
  writeFileSync(join(space.cwd, 'flat', 'cvs'), 'a file where the directory of CVs belongs');
  mkdirSync(join(space.cwd, 'nested', 'cvs', 'jane.json'), { recursive: true });
  mkdirSync(join(space.cwd, 'd.docx'));
  symlinkSync(join(space.cwd, 'd.docx'), join(space.cwd, 'dirlink.docx'));
  symlinkSync('loop.docx', join(space.cwd, 'loop.docx'));
  mkdirSync(join(space.cwd, 'sealed'), { mode: 0o555 });
  mkdirSync(join(space.cwd, 'barred'), { mode: 0o000 });
  mkdirSync(join(space.cwd, 'sealed-home'), { mode: 0o555 });
  execFileSync('mkfifo', [join(space.cwd, 'pipe.png')]);
  mkdirSync(join(space.cwd, 'piped', 'cvs'), { recursive: true });
  execFileSync('mkfifo', [join(space.cwd, 'piped', 'cvs', 'pipe.json')]);
  execFileSync('mkfifo', [join(space.home, 'cvs', 'pipe.png')]);
  const piped = { cv: 'jane', person: { photo: 'cvs/pipe.png' } };
  writeFileSync(join(space.home, 'profiles', 'piped.json'), JSON.stringify(piped));
  const cases: [string[], string, string | undefined][] = [
    [['show', '--home', join(space.cwd, 'notes.txt')], 'ROOT_NOT_FOUND', 'home'],
    [['show', '--home', join(space.cwd, 'notes.txt', 'x')], 'ROOT_NOT_FOUND', 'home'],
    // adx lists every entry and follows no link: a file cvs is no directory, and a directory or a
    // pipe at a CV is listed and no file.
    [['cvs', '--home', join(space.cwd, 'flat')], 'NOT_A_DIRECTORY', 'home'],
    [['show', '--home', join(space.cwd, 'nested')], 'NOT_A_FILE', 'cv'],
    [['photo', 'set', '--file', space.cwd], 'NOT_A_FILE', 'file'],
    [['photo', 'set', '--file', join(space.cwd, 'huge.png')], 'INPUT_TOO_LARGE', 'file'],
    [['photo', 'set', '--file', join(space.cwd, 'pipe.png')], 'NOT_A_FILE', 'file'],
    [['show', '--home', join(space.cwd, 'piped')], 'NOT_A_FILE', 'cv'],
    [['build', '--profile', 'piped', '--out', 'p.docx', '--dry-run'], 'NOT_A_FILE', 'profile'],
    [['photo', 'set', '--file', join(space.cwd, 'locked.png')], 'PATH_REFUSED', 'file'],
    [['photo', 'set', '--file', join(space.cwd, 'notes.txt', 'x.png')], 'NOT_A_DIRECTORY', 'file'],
    [
      ['photo', 'set', '--file', join(space.cwd, `${'a'.repeat(300)}.png`)],
      'INVALID_INPUT',
      'file',
    ],
    [['show', '--profile', 'acme', '--home', join(space.cwd, 'nowhere')], 'ROOT_NOT_FOUND', 'home'],
    [['show', '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv'],
    [['plan', '--home', join(space.cwd, 'notes.txt')], 'ROOT_NOT_FOUND', 'home'],
    [['plan', '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv'],
    [['build', '--out', 'notes.txt/x.docx', '--dry-run'], 'NOT_A_DIRECTORY', 'out'],
    [['build', '--out', 'd.docx', '--dry-run'], 'NOT_A_FILE', 'out'],
    [['build', '--out', 'sealed/x.docx'], 'PATH_REFUSED', 'out'],
    [['build', '--out', 'barred/x.docx', '--dry-run'], 'PATH_REFUSED', 'out'],
    [
      ['init', '--cv', 'erika', '--input', NEW_CV, '--home', join(space.cwd, 'sealed-home')],
      'SYSTEM_REFUSED',
      'cv',
    ],
  ];
  for (const [argv, code, path] of cases) {
    const { exitCode, answer } = await call(space, argv);
    const [issue] = answer.issues ?? [];
    assert.deepEqual([exitCode, issue?.code, issue?.path], [1, code, path], argv.join(' '));
  }
  assert.deepEqual(readdirSync(join(space.cwd, 'sealed')), []);
  // oriko alone finds the data directory through ORIKO_HOME: a file is no directory; a file cvs is
  // no directory of CVs, and init cannot write there; a cvs nobody may read is the person's to
  // solve.
  mkdirSync(join(space.cwd, 'locked', 'cvs'), { recursive: true });
  chmodSync(join(space.cwd, 'locked', 'cvs'), 0o000);
  const started = async (home: string) => {
    const { exitCode, answer } = await call({ ...space, home }, []);
    const requires = answer.next?.map(step => step.requires);
    return [exitCode, answer.action, answer.issues?.map(issue => issue.code), requires];
  };
  assert.deepEqual(
    [
      await started(join(space.cwd, 'notes.txt')),
      await started(join(space.cwd, 'flat')),
      await started(join(space.cwd, 'locked')),
    ],
    [
      [1, 'ask', ['ROOT_NOT_FOUND'], undefined],
      [1, 'fix', ['NOT_A_DIRECTORY'], undefined],
      [1, 'ask', ['SYSTEM_REFUSED'], undefined],
    ],
  );
  // --home moves the directory of oriko alone too, and the refusal names the option, not the
  // variable.
  const missing = join(space.cwd, 'missing');
  const unmoved = await call(space, ['--home', missing]);
  const said = z.array(z.looseObject({ code: z.string(), message: z.string() }));
  assert.deepEqual(
    [unmoved.exitCode, unmoved.answer.action, said.parse(unmoved.answer.issues)],
    [
      1,
      'ask',
      [
        {
          code: 'ROOT_NOT_FOUND',
          path: 'home',
          message: `--home names ${missing}, and no directory is there`,
          hint: 'Ask the person for the directory: the one the message names is not there',
        },
      ],
    ],
  );
  // A directory that is not there stands beside the mistake, and no step leads to oriko alone in
  // it.
  const lost = await call(space, ['paint', '--home', missing]);
  assert.deepEqual(
    lost.answer.issues?.map(issue => [issue.code, issue.command]),
    [
      ['UNKNOWN_COMMAND', undefined],
      ['ROOT_NOT_FOUND', undefined],
    ],
  );
  const flatInit = ['init', '--cv', 'erika', '--input', NEW_CV, '--home', join(space.cwd, 'flat')];
  assert.deepEqual((await call(space, flatInit)).codes, ['NOT_A_DIRECTORY']);
  // A link at --out, to a directory or to itself, is replaced by the write, never followed.
  for (const name of ['dirlink.docx', 'loop.docx'])
    assert.equal((await call(space, ['build', '--out', name, '--dry-run'])).exitCode, 0, name);
  // A link to a directory on the way of --out is no directory, so the write never goes through it.
  mkdirSync(join(space.cwd, 'reports'));
  symlinkSync(join(space.cwd, 'reports'), join(space.cwd, 'latest'));
  const built = await call(space, ['build', '--out', 'latest/cv.docx']);
  assert.deepEqual(
    [built.exitCode, built.answer.issues?.map(issue => [issue.code, issue.path])],
    [1, [['NOT_A_DIRECTORY', 'out']]],
  );
  assert.deepEqual(readdirSync(join(space.cwd, 'reports')), []);
  // adx answers a directory the caller may not write to as the person's to solve, at the field of
  // the file, so the caller sees which value led there.
  chmodSync(join(space.home, 'cvs'), 0o555);
  const edit = await call(space, ['block', 'remove', '--input', JSON.stringify({ id: 'awards' })]);
  const [refused] = edit.answer.issues ?? [];
  assert.deepEqual(
    [edit.exitCode, edit.answer.action, refused?.code, refused?.path],
    [1, 'ask', 'SYSTEM_REFUSED', 'cv'],
  );
});

// One source answers both the list of --cv and the check of its value, so the list holds every
// CV, the one the profile names among them.
test('a profile decides the CV for show, and the list of CVs holds every CV', async () => {
  const space = workspace();
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const shown = z.object({ cv: z.string() }).loose();
  assert.equal(
    shown.parse((await call(space, ['show', '--profile', 'acme'])).answer.result).cv,
    'jane',
  );
  assert.deepEqual((await call(space, ['show', '--profile', 'acme', '--cv'])).answer.result, {
    option: 'cv',
    values: [{ value: 'erika' }, { value: 'jane' }],
  });
  // The list of --profile holds every profile, so a profile of another CV is a mismatch.
  assert.deepEqual((await call(space, ['show', '--profile', 'acme', '--cv', 'erika'])).codes, [
    'CV_MISMATCH',
  ]);
  assert.deepEqual((await call(space, ['show', '--cv', 'erika', '--profile'])).answer.result, {
    option: 'profile',
    values: [{ value: 'acme' }, { value: 'broken' }],
  });
  // A profile that holds no JSON names no CV here, so show takes the CV of --cv.
  writeFileSync(join(space.home, 'profiles', 'badjson.json'), '{');
  const named = await call(space, ['show', '--profile', 'badjson', '--cv', 'erika']);
  assert.equal(shown.parse(named.answer.result).cv, 'erika');
});

test('names the unknown option in the path of the refusal', async () => {
  const [issue] = (await call(workspace(), ['plan', '--color'])).answer.issues ?? [];
  assert.equal(issue?.path, 'color');
});

// The schema refuses the path where the data enters; a link, wherever it leads, where it opens.
test('refuses a photo path that leaves the data directory', async () => {
  const space = workspace();
  const path = join(space.home, 'cvs', 'jane.json');
  const master = readFileSync(path, 'utf8');
  writeFileSync(path, master.replace('"cvs/jane.png"', '"cvs/../../photo.png"'));
  const invalid = await call(space, ['build', '--out', 'out.docx']);
  assert.deepEqual([invalid.exitCode, invalid.codes], [1, ['INVALID_INPUT']]);
  writeFileSync(join(space.cwd, 'outside.png'), photo());
  symlinkSync(join(space.cwd, 'outside.png'), join(space.home, 'cvs', 'linked.png'));
  writeFileSync(path, master.replace('"cvs/jane.png"', '"cvs/linked.png"'));
  const linked = await call(space, ['build', '--out', 'out.docx']);
  assert.deepEqual([linked.exitCode, linked.codes], [1, ['NOT_A_FILE']]);
});

// A link in the data directory never redirects a write: the write replaces the link, not its
// target.
test('writes never follow a link out of the data directory', async () => {
  const space = workspace();
  const victim = join(space.cwd, 'victim.txt');
  writeFileSync(victim, 'untouched');
  // init reads a placeholder that stands there, and adx refuses a link out of the root at the
  // read; a link at the CV is a CV that exists, which init never replaces.
  symlinkSync(victim, join(space.home, 'placeholder.png'));
  const outside = await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  assert.deepEqual(
    [outside.exitCode, outside.codes, existsSync(join(space.home, 'cvs', 'erika.json'))],
    [1, ['NOT_A_FILE'], false],
  );
  rmSync(join(space.home, 'placeholder.png'));
  symlinkSync(victim, join(space.home, 'cvs', 'eva.json'));
  const linked = await call(space, ['init', '--cv', 'eva', '--input', NEW_CV]);
  assert.deepEqual([linked.exitCode, linked.codes], [1, ['CV_EXISTS']]);
  assert.equal(readFileSync(victim, 'utf8'), 'untouched');
  assert.equal(existsSync(join(space.home, 'placeholder.png')), false);
  rmSync(join(space.home, 'cvs', 'eva.json'));
  // An edit runs on adx, which stages under a name of its own beside the CV and leaves no
  // file behind; a CV that is a link out of the data directory is listed and never read, so the
  // edit never reaches the link's target.
  const cvs = join(space.home, 'cvs');
  const input = JSON.stringify({ id: 'awards' });
  assert.equal(
    (await call(space, ['block', 'remove', '--cv', 'jane', '--input', input])).exitCode,
    0,
  );
  assert.deepEqual(readdirSync(cvs).sort(), ['jane.json', 'jane.png']);
  const moved = join(space.cwd, 'jane.json');
  renameSync(join(cvs, 'jane.json'), moved);
  symlinkSync(moved, join(cvs, 'jane.json'));
  const before = readFileSync(moved, 'utf8');
  const edited = await call(space, [
    'block',
    'remove',
    '--cv',
    'jane',
    '--input',
    '{"id":"campus"}',
  ]);
  assert.deepEqual([edited.codes, readFileSync(moved, 'utf8')], [['NOT_A_FILE'], before]);
});

// A command that writes several files writes all of them or none: here the CV file cannot be
// written, so the placeholder is not left behind either.
test('a refused write leaves none of the files of the command', async () => {
  const space = workspace();
  chmodSync(join(space.home, 'cvs'), 0o555);
  const { exitCode, codes } = await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  assert.deepEqual(
    [exitCode, codes, existsSync(join(space.home, 'placeholder.png'))],
    [1, ['SYSTEM_REFUSED'], false],
  );
});

// adx lists every entry of cvs/, so a link or a directory at a CV is a CV that exists, and init
// never replaces one. The placeholder is written only when nothing stands there, and one that
// stands there is read, so a link or a directory there is refused before either file is written.
test('init refuses a link or a directory at the CV or at the placeholder, and writes nothing', async () => {
  const space = workspace();
  const cvs = join(space.home, 'cvs');
  symlinkSync('jane.json', join(cvs, 'linked.json'));
  symlinkSync('missing.json', join(cvs, 'nowhere.json'));
  writeFileSync(join(space.cwd, 'outside.json'), '{}');
  symlinkSync(join(space.cwd, 'outside.json'), join(cvs, 'out.json'));
  mkdirSync(join(cvs, 'directory.json'));
  const jane = readFileSync(join(cvs, 'jane.json'));
  for (const cv of ['linked', 'nowhere', 'out', 'directory']) {
    for (const dryRun of [[], ['--dry-run']]) {
      const { exitCode, answer } = await call(space, [
        'init',
        '--cv',
        cv,
        '--input',
        NEW_CV,
        ...dryRun,
      ]);
      const [issue] = answer.issues ?? [];
      assert.deepEqual(
        [exitCode, issue?.code, issue?.path],
        [1, 'CV_EXISTS', 'cv'],
        `${cv} ${dryRun}`,
      );
    }
  }
  assert.deepEqual(
    [
      readFileSync(join(space.cwd, 'outside.json'), 'utf8'),
      readFileSync(join(cvs, 'jane.json')),
      lstatSync(join(cvs, 'linked.json')).isSymbolicLink(),
    ],
    ['{}', jane, true],
  );
  // A placeholder that stands as a link inside or nowhere, or as a directory, is no regular file.
  const linked = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  writeFileSync(join(linked, 'mine.png'), photo());
  symlinkSync('mine.png', join(linked, 'placeholder.png'));
  const nowhere = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  symlinkSync('missing.png', join(nowhere, 'placeholder.png'));
  const directory = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  mkdirSync(join(directory, 'placeholder.png'));
  for (const at of [linked, nowhere, directory]) {
    for (const dryRun of [[], ['--dry-run']]) {
      const argv = ['init', '--cv', 'eva', '--input', NEW_CV, '--home', at, ...dryRun];
      const { exitCode, answer } = await call(space, argv);
      const [issue] = answer.issues ?? [];
      assert.deepEqual(
        [exitCode, issue?.code, issue?.path, existsSync(join(at, 'cvs', 'eva.json'))],
        [1, 'NOT_A_FILE', 'home', false],
        `${at} ${dryRun}`,
      );
    }
  }
  assert.deepEqual(
    [readFileSync(join(linked, 'mine.png')), existsSync(join(nowhere, 'missing.png'))],
    [photo(), false],
  );
});

// The root assets holds the files oriko ships, so a missing one is a broken install, which no
// call fixes, since no field of the call chose the file. The test makes adx look for each shipped
// file in a missing directory.
test('a missing icon or placeholder photo oriko ships is a bug at the root assets', async t => {
  const file = assets.file.bind(assets);
  t.mock.method(assets, 'file', (path: string, named: Parameters<typeof file>[1]) =>
    file(`gone/${path}`, named),
  );
  const space = workspace();
  const empty = mkdtempSync(join(tmpdir(), 'oriko-home-'));
  const init = await call(space, ['init', '--cv', 'erika', '--input', NEW_CV, '--home', empty]);
  const build = await call(space, ['build', '--out', 'x.docx', '--dry-run']);
  const broken =
    'Stop and tell the person: the files the tool ships are missing or wrong, so its install is broken';
  const directory = fileURLToPath(new URL('../../assets', import.meta.url));
  for (const [{ exitCode, answer }, message] of [
    [init, `The placeholder photo gone/placeholder.png is not in the root assets, in ${directory}`],
    [build, `The icon gone/job-pin.png is not in the root assets, in ${directory}`],
  ] as const) {
    const [issue] = answer.issues ?? [];
    assert.deepEqual(
      [exitCode, answer.action, issue?.code, issue?.path, issue?.hint, issue?.message],
      [2, 'bug', 'FILE_NOT_FOUND', 'assets', broken, message],
    );
  }
  assert.equal(existsSync(join(empty, 'cvs', 'erika.json')), false);
});

const PAGE = '<!doctype html><html><body><h1>Senior Go Engineer</h1><p>Berlin</p></body></html>';

// read reaches the web through adx's public remote, so a mock answers each whole URL; the
// test kit sends to nothing else, and a URL no route names answers 404.
const reading = (pages: Record<string, string | Uint8Array | Reply> = {}): Space => ({
  ...workspace(),
  mocks: [mock(web, { 'GET https://jobs.example/1': PAGE, ...pages })],
});

const stored = (space: Space, ...path: string[]) => {
  const file = join(space.home, ...path);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
};

const Read = z.object({
  read: z.array(z.looseObject({ role: z.string(), source: z.string(), kind: z.string() })),
  posting: z.unknown().optional(),
  notes: z.unknown().optional(),
});

// The answer and the stored posting name a source as the caller typed it, here its absolute path.
test('read stores a posting from a file or an https URL beside its profile', async () => {
  const space = reading();
  const job = join(space.cwd, 'job.pdf');
  writeFileSync(job, pdf('Senior Go Engineer'));
  const fromFile = await call(space, ['read', '--profile', 'acme', '--posting', job]);
  assert.deepEqual(
    [fromFile.exitCode, fromFile.answer.applied, fromFile.answer.result],
    [
      0,
      true,
      {
        read: [
          {
            role: 'posting',
            source: job,
            kind: 'pdf',
            chars: 18,
            replaced: 0,
            stored: 'profiles/acme.posting.md',
            text: 'Senior Go Engineer',
          },
        ],
        profile: 'acme',
        posting: { file: 'profiles/acme.posting.md', bytes: 49 + job.length, replaces: false },
      },
    ],
  );
  assert.equal(
    stored(space, 'profiles', 'acme.posting.md'),
    `---\nsource: "${job}"\nkind: pdf\n---\n\nSenior Go Engineer\n`,
  );
  assert.equal(statSync(join(space.home, 'profiles', 'acme.posting.md')).mode & 0o777, 0o600);
  // A dry run of a download reads the page as the real run does, and stores nothing.
  const link = 'https://jobs.example/1';
  const dry = await call(space, ['read', '--profile', 'globex', '--posting', link, '--dry-run']);
  assert.deepEqual(
    [
      dry.exitCode,
      Read.parse(dry.answer.result).read[0]?.kind,
      stored(space, 'profiles', 'globex.posting.md'),
    ],
    [0, 'html', null],
  );
  const fromWeb = await call(space, ['read', '--profile', 'globex', '--posting', link]);
  assert.deepEqual(
    [fromWeb.exitCode, stored(space, 'profiles', 'globex.posting.md')],
    [0, `---\nsource: "${link}"\nkind: html\n---\n\n# Senior Go Engineer\n\nBerlin\n`],
  );
  // A scheme is a scheme in any case, so this is the same URL, and no file.
  const upper = await call(space, ['read', '--resume', 'HTTPS://jobs.example/1']);
  assert.deepEqual([upper.exitCode, Read.parse(upper.answer.result).read[0]?.kind], [0, 'html']);
});

// Each source is named as the caller typed it: absolute, relative, or below --files, where adx
// holds it relative to that directory.
test('read appends notes beside the CV, and answers an old CV without storing it', async () => {
  const space = reading();
  const [a, b] = ['a.md', 'b.txt'].map(name => join(space.cwd, name));
  const person = mkdtempSync(join(tmpdir(), 'oriko-person-'));
  const old = join(person, 'old.docx');
  writeFileSync(a, 'Led the move to Go');
  writeFileSync(b, 'Mentored four engineers');
  writeFileSync(old, await docx(['Jane Doe', 'Engineer']));
  const notes = join(space.home, 'cvs', 'jane.notes.md');
  const first = await call(space, ['read', '--notes', a, '--notes', 'b.txt']);
  assert.deepEqual(Read.parse(first.answer.result).notes, {
    file: 'cvs/jane.notes.md',
    bytes: statSync(notes).size,
    replaces: false,
  });
  const again = await call(space, ['read', '--notes', a]);
  assert.deepEqual(Read.parse(again.answer.result).notes, {
    file: 'cvs/jane.notes.md',
    bytes: statSync(notes).size,
    replaces: true,
    changes: {
      added: [`## ${a}`, '', 'Led the move to Go', ''],
      changed: [],
      removed: [],
      more: 0,
    },
  });
  assert.equal(
    stored(space, 'cvs', 'jane.notes.md'),
    `## ${a}\n\nLed the move to Go\n\n## b.txt\n\nMentored four engineers\n\n## ${a}\n\nLed the move to Go\n`,
  );
  const before = [readdirSync(join(space.home, 'cvs')), readdirSync(join(space.home, 'profiles'))];
  const resume = await call(space, ['read', '--resume', old, '--files', person]);
  assert.deepEqual(resume.answer.result, {
    read: [
      {
        role: 'resume',
        source: old,
        kind: 'docx',
        chars: 17,
        replaced: 0,
        text: 'Jane Doe\nEngineer',
      },
    ],
  });
  assert.deepEqual(
    [readdirSync(join(space.home, 'cvs')), readdirSync(join(space.home, 'profiles'))],
    before,
  );
});

// Notes go to the CV the profile names, as for every command that takes both.
test('read picks the CV its notes belong to, and refuses a call that names no CV of them', async () => {
  const space = reading();
  const a = join(space.cwd, 'a.md');
  writeFileSync(a, 'Led the move to Go');
  writeFileSync(join(space.home, 'profiles', 'ghost.json'), JSON.stringify({ cv: 'ghost' }));
  // A profile that cannot be read names no CV, so the notes go to the only one.
  writeFileSync(join(space.home, 'profiles', 'badjson.json'), '{');
  writeFileSync(join(space.home, 'profiles', 'big.json'), ' '.repeat(1_000_001));
  for (const profile of ['badjson', 'big'])
    assert.equal((await call(space, ['read', '--notes', a, '--profile', profile])).exitCode, 0);
  await call(space, ['init', '--cv', 'erika', '--input', NEW_CV]);
  const toErika = await call(space, ['read', '--notes', a, '--cv', 'erika']);
  assert.equal(Read.parse(toErika.answer.result).notes !== undefined, true);
  const empty = join(space.cwd, 'empty-home');
  mkdirSync(empty);
  const cases: [string[], string, string | undefined][] = [
    [['read', '--notes', a], 'CV_REQUIRED', 'cv'],
    [['read', '--notes', a, '--cv', 'nobody'], 'NOT_IN_LIST', 'cv'],
    [['read', '--notes', a, '--profile', 'ghost'], 'UNKNOWN_CV', 'profile.cv'],
    [['read', '--notes', a, '--cv', 'erika', '--profile', 'acme'], 'CV_MISMATCH', 'cv'],
    [['read', '--notes', a, '--home', empty], 'NO_CV', 'home'],
    [['read', '--posting'], 'MISSING_VALUE', 'posting'],
    [['read', 'extra'], 'UNEXPECTED_ARGUMENT', 'extra'],
    [['read', '--home', 'a.md'], 'ROOT_NOT_FOUND', 'home'],
  ];
  for (const [argv, code, path] of cases) {
    const [issue] = (await call(space, argv)).answer.issues ?? [];
    assert.deepEqual([issue?.code, issue?.path], [code, path], argv.join(' '));
  }
  // For notes a profile is picked by its name among the stored ones, an id or not; any other name
  // is read nowhere, inside the data directory or out of it.
  const erika = JSON.stringify({ cv: 'erika' });
  writeFileSync(join(space.home, 'profiles', 'Big_Job.json'), erika);
  writeFileSync(join(space.home, 'x.json'), erika);
  mkdirSync(join(space.home, 'profiles', 'a'));
  writeFileSync(join(space.home, 'profiles', 'a', 'b.json'), erika);
  writeFileSync(join(space.cwd, 'abs.json'), erika);
  const picked = await call(space, ['read', '--notes', a, '--profile', 'Big_Job', '--dry-run']);
  assert.equal(z.object({ cv: z.string() }).loose().parse(picked.answer.result).cv, 'erika');
  for (const name of ['../x', 'a/b', join(space.cwd, 'abs'), ''])
    assert.deepEqual(
      (await call(space, ['read', '--notes', a, '--input', JSON.stringify({ profile: name })]))
        .codes,
      ['CV_REQUIRED'],
      name,
    );
  // Beside --posting the name becomes the file of the posting, so it must be an id.
  for (const name of ['Big_Job', '../x', 'a/b', ''])
    assert.deepEqual(
      (
        await call(space, ['read', '--posting', a, '--input', JSON.stringify({ profile: name })])
      ).answer.issues?.map(issue => [issue.code, issue.path]),
      [['INVALID_INPUT', 'profile']],
      name,
    );
  assert.deepEqual(readdirSync(join(space.home, 'profiles')).sort(), [
    'Big_Job.json',
    'a',
    'acme.json',
    'badjson.json',
    'big.json',
    'broken.json',
    'ghost.json',
  ]);
  // One source answers both the list of --cv and the check of its value, so it lists every CV.
  assert.deepEqual((await call(space, ['read', '--profile', 'acme', '--cv'])).answer.result, {
    option: 'cv',
    values: [{ value: 'erika' }, { value: 'jane' }],
  });
  // --profile may name a new profile, so it lists the existing names.
  assert.deepEqual((await call(space, ['read', '--profile'])).answer.result, {
    option: 'profile',
    existing: ['Big_Job', 'acme', 'badjson', 'big', 'broken', 'ghost'],
  });
});

// One answer names every issue of every input, and a refused call stores nothing at all. adx
// reads a file and a URL and raises its own codes for them, each at the place of its value.
test('read refuses with every issue of every input, and then stores nothing', async () => {
  const space = reading({
    'GET https://jobs.example/busy': reply(503),
    'GET https://jobs.example/away': reply(302, undefined, { location: 'http://jobs.example/1' }),
  });
  const at = (name: string) => join(space.cwd, name);
  writeFileSync(at('job.pdf'), pdf('Senior Go Engineer'));
  writeFileSync(at('scan.pdf'), pdf());
  writeFileSync(at('image.png'), photo());
  writeFileSync(at('a.md'), 'Led the move to Go');
  writeFileSync(at('huge.txt'), Buffer.alloc(10_000_001, 'a'));
  writeFileSync(at('locked.md'), 'no one may read this', { mode: 0o000 });
  mkdirSync(at('empty'));
  symlinkSync(at('a.md'), at('link.md'));
  const outside = join(mkdtempSync(join(tmpdir(), 'oriko-outside-')), 'job.pdf');
  writeFileSync(outside, pdf('Senior Go Engineer'));
  const posting = ['read', '--profile', 'acme', '--posting'];
  const cases: [string[], string[], string][] = [
    [['read'], ['NOTHING_TO_READ'], 'fix'],
    [['read', '--posting', at('job.pdf')], ['MISSING_OPTION'], 'fix'],
    [['read', '--profile', '../acme', '--posting', at('job.pdf')], ['INVALID_INPUT'], 'fix'],
    [
      [...posting, at('scan.pdf'), '--notes', at('a.md'), '--notes', at('image.png')],
      ['NO_TEXT', 'UNSUPPORTED_KIND'],
      'fix',
    ],
    // A URL is https on port 443 at a public address, at every redirect too.
    [[...posting, 'http://jobs.example/1'], ['URL_NOT_ALLOWED'], 'fix'],
    [[...posting, 'https://127.0.0.1/1'], ['URL_NOT_ALLOWED'], 'fix'],
    [[...posting, 'https://jobs.example/away'], ['URL_NOT_ALLOWED'], 'fix'],
    // Any scheme makes a URL, which adx refuses unless it is https; none makes a file.
    [[...posting, 'ftp://jobs.example/1'], ['URL_NOT_ALLOWED'], 'fix'],
    [[...posting, 'file:///etc/hosts'], ['URL_NOT_ALLOWED'], 'fix'],
    [[...posting, 'https://jobs.example/gone'], ['SERVER_REFUSED'], 'ask'],
    [[...posting, 'https://jobs.example/busy'], ['SERVER_BUSY'], 'retry'],
    [[...posting, at('missing.pdf')], ['FILE_NOT_FOUND'], 'fix'],
    [[...posting, at('empty')], ['NOT_A_FILE'], 'fix'],
    [[...posting, at('huge.txt')], ['INPUT_TOO_LARGE'], 'fix'],
    [[...posting, at('locked.md')], ['PATH_REFUSED'], 'fix'],
    // A file lies in the working directory or below --files, and adx follows no link to it.
    [[...posting, outside], ['PATH_OUTSIDE'], 'fix'],
    [[...posting, at('link.md')], ['NOT_A_FILE'], 'fix'],
    [['read', '--notes', at('missing.md'), '--home', at('empty')], ['FILE_NOT_FOUND'], 'fix'],
  ];
  for (const [argv, expected, action] of cases) {
    const { exitCode, codes, answer } = await call(space, argv);
    assert.deepEqual([exitCode, codes, answer.action], [1, expected, action], argv.join(' '));
  }
  assert.deepEqual(
    [stored(space, 'profiles', 'acme.posting.md'), stored(space, 'cvs', 'jane.notes.md')],
    [null, null],
  );
  // Every path and URL issue of one call stands in one answer, each at the place of its value, a
  // system error on the way to a file too.
  mkdirSync(at('locked'));
  writeFileSync(at('locked/x.md'), 'no one may reach this');
  chmodSync(at('locked'), 0o000);
  const mixed = ['read', '--notes', at('a.md'), '--notes', at('missing.md'), '--notes'];
  const answered = await call(space, [
    ...[...mixed, at('locked/x.md'), '--notes', at('link.md'), '--resume'],
    'http://jobs.example/1',
  ]);
  chmodSync(at('locked'), 0o700);
  assert.deepEqual(
    answered.answer.issues?.map(issue => [issue.code, issue.path, issue.message]),
    [
      ['FILE_NOT_FOUND', 'notes.1', 'The note missing.md is not in the root here'],
      ['PATH_REFUSED', 'notes.2', 'lstat of locked/x.md failed with EACCES'],
      ['NOT_A_FILE', 'notes.3', 'The note link.md is a link, not a regular file'],
      ['URL_NOT_ALLOWED', 'resume', 'http://jobs.example/1 is no https URL'],
    ],
  );
  // oriko's own codes of a document stand at the place of its value too.
  const kinds = ['read', '--notes', at('a.md'), '--notes', at('image.png'), '--resume'];
  assert.deepEqual(
    (await call(space, [...kinds, at('scan.pdf')])).answer.issues?.map(issue => [
      issue.code,
      issue.path,
    ]),
    [
      ['UNSUPPORTED_KIND', 'notes.1'],
      ['NO_TEXT', 'resume'],
    ],
  );
  const [missing] = (await call(space, ['read'])).answer.issues ?? [];
  assert.equal(missing?.command, 'oriko schema read');
});

// The web of read follows at most 5 redirects in one try and reads at most 10,000,000 bytes.
// The 20 seconds of a try cannot be mocked: a mock answers at once.
test('read follows the redirects and reads the bytes the web allows, and refuses one more', async () => {
  const hops = Object.fromEntries(
    [0, 1, 2, 3, 4, 5].map(hop => [
      `GET https://jobs.example/hop${hop}`,
      reply(302, undefined, { location: `https://jobs.example/hop${hop + 1}` }),
    ]),
  );
  const space = reading({
    ...hops,
    'GET https://jobs.example/hop6': PAGE,
    'GET https://jobs.example/full': new Uint8Array(10_000_000).fill(0xff),
    'GET https://jobs.example/over': new Uint8Array(10_000_001).fill(0xff),
  });
  const cases: [string, number, string | undefined, string | undefined][] = [
    ['https://jobs.example/hop1', 0, undefined, undefined],
    ['https://jobs.example/hop0', 1, 'SERVER_REFUSED', 'ask'],
    // The bytes at the limit are read, and no text of a kind oriko reads.
    ['https://jobs.example/full', 1, 'UNSUPPORTED_KIND', 'fix'],
    ['https://jobs.example/over', 1, 'SERVER_REFUSED', 'ask'],
  ];
  for (const [link, exitCode, code, action] of cases) {
    const answered = await call(space, ['read', '--resume', link]);
    const [issue] = answered.answer.issues ?? [];
    assert.deepEqual(
      [answered.exitCode, issue?.code, issue?.path, answered.answer.action],
      [exitCode, code, code === undefined ? undefined : 'resume', action],
      link,
    );
  }
});

// Only adx's refusal of this one URL is an issue of the call; any other refusal adx threw,
// a bug or one that stands elsewhere, ends the call as adx raised it, without the issue of the
// picture passed as notes.
test('read takes a refusal of the web only at the field of its source', async t => {
  const space = reading();
  const image = join(space.cwd, 'image.png');
  writeFileSync(image, photo());
  const refusal = { step: 'web', reason: 'refused', next: 'ask the person', state: '' };
  const cases: [Refused, string, [string, string | undefined][]][] = [
    [
      new Refused({ ...refusal, kind: 'bug' }, [noText.at('posting', 'as a bug')]),
      'bug',
      [['NO_TEXT', 'posting']],
    ],
    [
      new Refused({ ...refusal, kind: 'fix' }, [noText.at('notes', 'at another field')]),
      'fix',
      [['NO_TEXT', 'notes']],
    ],
    [
      new Refused({ ...refusal, kind: 'fix' }, [noText.at(['posting', 'x'], 'below the field')]),
      'fix',
      [['NO_TEXT', 'posting.x']],
    ],
    [
      new Refused({ ...refusal, kind: 'fix' }, [
        noText.at('posting', 'at the field'),
        noText.at('notes', 'beside it'),
      ]),
      'fix',
      [
        ['NO_TEXT', 'posting'],
        ['NO_TEXT', 'notes'],
      ],
    ],
  ];
  for (const [thrown, action, issues] of cases) {
    const get = t.mock.method(web, 'get', async () => {
      throw thrown;
    });
    const argv = ['read', '--profile', 'acme', '--posting', 'https://jobs.example/1'];
    const answered = await call(space, [...argv, '--notes', image]);
    get.mock.restore();
    assert.deepEqual(
      [answered.answer.action, answered.answer.issues?.map(issue => [issue.code, issue.path])],
      [action, issues],
      action,
    );
  }
});

// A posting is replaced only on request; the same text again is no change, and a dry run writes nothing.
test('read keeps a stored posting unless --replace is given', async () => {
  const space = reading();
  const [job, other] = [join(space.cwd, 'job.pdf'), join(space.cwd, 'new.txt')];
  writeFileSync(job, pdf('Senior Go Engineer'));
  writeFileSync(other, 'Staff Go Engineer');
  const posting = ['read', '--profile', 'acme', '--posting'];
  const Posting = z.object({ posting: z.object({ unchanged: z.boolean().optional() }) });
  assert.equal((await call(space, [...posting, job])).exitCode, 0);
  const same = await call(space, [...posting, job]);
  assert.equal(Posting.parse(same.answer.result).posting.unchanged, true);
  const [taken] = (await call(space, [...posting, other])).answer.issues ?? [];
  assert.deepEqual(
    [taken?.code, taken?.command],
    [
      'ALREADY_EXISTS',
      `oriko read --posting ${other} --profile acme --home ${space.home} --replace --dry-run`,
    ],
  );
  assert.equal((await call(space, [...posting, other, '--replace', '--dry-run'])).exitCode, 0);
  assert.match(stored(space, 'profiles', 'acme.posting.md') ?? '', /Senior Go Engineer/);
  assert.equal((await call(space, [...posting, other, '--replace'])).exitCode, 0);
  assert.match(stored(space, 'profiles', 'acme.posting.md') ?? '', /Staff Go Engineer/);
});

// adx follows no link at a target: a link at the posting is ALREADY_EXISTS and --replace replaces
// the link itself; notes at a link are no file to append to. No stored file behind a link changes.
test('read replaces a link at the posting only with --replace, and appends no notes to a link', async () => {
  const space = reading();
  const a = join(space.cwd, 'a.md');
  writeFileSync(a, 'Led the move to Go');
  const outside = join(space.cwd, 'outside.md');
  writeFileSync(outside, 'untouched');
  const profiles = join(space.home, 'profiles');
  symlinkSync('acme.json', join(profiles, 'linked.posting.md'));
  symlinkSync('missing.md', join(profiles, 'nowhere.posting.md'));
  symlinkSync(outside, join(profiles, 'out.posting.md'));
  mkdirSync(join(profiles, 'directory.posting.md'));
  const posting = (profile: string, ...flags: string[]) => [
    'read',
    '--posting',
    a,
    '--profile',
    profile,
    ...flags,
  ];
  const acme = readFileSync(join(profiles, 'acme.json'));
  // The posting stands at the profile it belongs to, the notes at their CV: each refusal stands at
  // the field that named its file.
  const cases: [string[], string, string][] = [
    [posting('linked'), 'ALREADY_EXISTS', 'profile'],
    [posting('nowhere'), 'ALREADY_EXISTS', 'profile'],
    [posting('out'), 'ALREADY_EXISTS', 'profile'],
    [posting('directory', '--replace'), 'NOT_A_FILE', 'profile'],
    // The notes are refused too, so the posting of the same call is not written either.
    [[...posting('globex'), '--notes', a], 'NOT_A_FILE', 'cv'],
  ];
  symlinkSync('jane.json', join(space.home, 'cvs', 'jane.notes.md'));
  for (const [argv, code, path] of cases) {
    const { exitCode, answer } = await call(space, argv);
    const [issue] = answer.issues ?? [];
    assert.deepEqual([exitCode, issue?.code, issue?.path], [1, code, path], argv.join(' '));
  }
  assert.equal(existsSync(join(profiles, 'globex.posting.md')), false);
  // A link inside, nowhere or out of the data directory is replaced with --replace, never followed.
  for (const profile of ['linked', 'nowhere', 'out'])
    assert.equal((await call(space, posting(profile, '--replace'))).exitCode, 0, profile);
  assert.deepEqual(
    [
      lstatSync(join(profiles, 'linked.posting.md')).isFile(),
      lstatSync(join(profiles, 'out.posting.md')).isFile(),
      readFileSync(join(profiles, 'acme.json')),
      readFileSync(outside, 'utf8'),
      existsSync(join(profiles, 'missing.md')),
      lstatSync(join(space.home, 'cvs', 'jane.notes.md')).isSymbolicLink(),
    ],
    [true, true, acme, 'untouched', false, true],
  );
  // Notes behind a link out of the data directory are no file either, before any write.
  rmSync(join(space.home, 'cvs', 'jane.notes.md'));
  symlinkSync(outside, join(space.home, 'cvs', 'jane.notes.md'));
  assert.deepEqual((await call(space, ['read', '--notes', a])).codes, ['NOT_A_FILE']);
  assert.equal(readFileSync(outside, 'utf8'), 'untouched');
  // A CV that is a link or a directory is listed, but no command reads it, so it gets no notes.
  symlinkSync('jane.json', join(space.home, 'cvs', 'linkcv.json'));
  mkdirSync(join(space.home, 'cvs', 'directorycv.json'));
  for (const cv of ['linkcv', 'directorycv']) {
    const { exitCode, answer } = await call(space, ['read', '--notes', a, '--cv', cv]);
    const [issue] = answer.issues ?? [];
    assert.deepEqual(
      [exitCode, issue?.code, issue?.path, existsSync(join(space.home, 'cvs', `${cv}.notes.md`))],
      [1, 'NOT_A_FILE', 'cv', false],
      cv,
    );
  }
});

// The notes of a CV stay within the size of a read file, as each source does.
test('read refuses notes that would grow past the limit of a read file', async () => {
  const space = reading();
  const a = join(space.cwd, 'a.md');
  writeFileSync(a, 'Led the move to Go');
  const notes = join(space.home, 'cvs', 'jane.notes.md');
  writeFileSync(notes, `${'a'.repeat(9_999_990)}\n`);
  const { codes, answer } = await call(space, ['read', '--notes', a]);
  assert.deepEqual([codes, answer.issues?.[0]?.path], [['SOURCE_TOO_LARGE'], 'notes']);
  assert.equal(statSync(notes).size, 9_999_991);
});

const profileSet = (name: string, profile: unknown, ...flags: string[]) => [
  'profile',
  'set',
  '--profile',
  name,
  '--input',
  JSON.stringify(profile),
  ...flags,
];

// The whole profile is replaced, so the answer names what it adds, changes and removes; an
// existing profile is replaced only on request, and a dry run shows the same without writing.
test('profile set stores a checked profile and names what it adds, changes and removes', async () => {
  const space = workspace();
  const acme = stored(space, 'profiles', 'acme.json');
  const fresh = { cv: 'jane', blocks: { campus: { hidden: true } } };
  const created = await call(space, profileSet('globex', fresh));
  assert.deepEqual(
    [created.exitCode, created.answer.applied, created.answer.result],
    [
      0,
      true,
      {
        name: 'globex',
        file: 'profiles/globex.json',
        bytes: 81,
        replaces: false,
        changes: { added: ['blocks.campus', 'cv'], changed: [], removed: [], more: 0 },
        cv: 'jane',
        fits: true,
        layout: [],
      },
    ],
  );
  assert.equal(stored(space, 'profiles', 'globex.json'), `${JSON.stringify(fresh, null, 2)}\n`);
  // The same profile again writes nothing and needs no --replace, so a call sent twice passes.
  const again = await call(space, profileSet('globex', fresh));
  assert.deepEqual(
    [
      again.exitCode,
      z.looseObject({ unchanged: z.boolean() }).parse(again.answer.result).unchanged,
    ],
    [0, true],
  );
  const [exists] = (await call(space, profileSet('acme', fresh))).answer.issues ?? [];
  assert.deepEqual(
    [exists?.code, exists?.command],
    [
      'ALREADY_EXISTS',
      `oriko profile set --profile acme --cv jane --input '{"blocks":{"campus":{"hidden":true}}}' --home ${space.home} --replace --dry-run`,
    ],
  );
  const preview = await call(space, profileSet('acme', fresh, '--replace', '--dry-run'));
  assert.deepEqual(
    [preview.answer.applied, Changed.parse(preview.answer.result).changes],
    [false, { added: ['blocks.campus'], changed: [], removed: ['blocks.freelance'], more: 0 }],
  );
  assert.equal(stored(space, 'profiles', 'acme.json'), acme);
  assert.equal((await call(space, profileSet('acme', fresh, '--replace'))).exitCode, 0);
  assert.equal(stored(space, 'profiles', 'acme.json'), `${JSON.stringify(fresh, null, 2)}\n`);
  // A profile that changes nothing is stored with its CV alone, and through stdin with --input -.
  const piped = await call(
    space,
    ['profile', 'set', '--profile', 'initech', '--input', '-'],
    '{"cv":"jane"}',
  );
  assert.deepEqual(
    [piped.exitCode, stored(space, 'profiles', 'initech.json')],
    [0, '{\n  "cv": "jane"\n}\n'],
  );
  // A stored profile that is no JSON counts as empty, so --replace mends it.
  writeFileSync(join(space.home, 'profiles', 'torn.json'), '{');
  const mended = await call(space, [
    'profile',
    'set',
    '--profile',
    'torn',
    '--cv',
    'jane',
    '--replace',
  ]);
  assert.deepEqual(Changed.parse(mended.answer.result).changes, {
    added: ['cv'],
    changed: [],
    removed: [],
    more: 0,
  });
  // A profile that makes the CV too long is stored; the answer says what does not fit.
  const long = await call(space, profileSet('long', { cv: 'jane', person: { role: LONG_ROLE } }));
  const fit = z.looseObject({
    fits: z.boolean(),
    layout: z.array(z.looseObject({ code: z.string(), path: z.string() })),
  });
  const { fits, layout } = fit.parse(long.answer.result);
  assert.deepEqual(
    [long.exitCode, fits, layout.map(found => [found.code, found.path]), long.answer.next],
    [0, false, [['ROLE_TOO_LONG', 'person.role']], undefined],
  );
});

const Changed = z.looseObject({ changes: z.unknown() });

// adx follows no link at the target of a write: a link at the profile, even to a stored CV, is
// ALREADY_EXISTS, and --replace replaces the link itself, so no stored file behind it changes.
test('profile set replaces a link at the profile only with --replace, and no file behind it', async () => {
  const space = workspace();
  const jane = stored(space, 'cvs', 'jane.json');
  symlinkSync('../cvs/jane.json', join(space.home, 'profiles', 'evil.json'));
  const evil = await call(space, profileSet('evil', { cv: 'jane' }));
  assert.deepEqual([evil.exitCode, evil.codes], [1, ['ALREADY_EXISTS']]);
  const outside = join(space.cwd, 'outside.json');
  writeFileSync(outside, 'outside');
  symlinkSync(outside, join(space.home, 'profiles', 'out.json'));
  symlinkSync('nowhere.json', join(space.home, 'profiles', 'dangling.json'));
  for (const name of ['evil', 'out', 'dangling']) {
    const replaced = await call(space, profileSet(name, { cv: 'jane' }, '--replace'));
    const file = join(space.home, 'profiles', `${name}.json`);
    assert.deepEqual(
      [
        replaced.exitCode,
        lstatSync(file).isSymbolicLink(),
        stored(space, 'profiles', `${name}.json`),
      ],
      [0, false, '{\n  "cv": "jane"\n}\n'],
      name,
    );
  }
  assert.deepEqual(
    [
      stored(space, 'cvs', 'jane.json'),
      readFileSync(outside, 'utf8'),
      stored(space, 'profiles', 'nowhere.json'),
    ],
    [jane, 'outside', null],
  );
});

// A profile stored before in another key order is the same profile, so nothing is written.
test('profile set writes nothing for the content of the stored profile in another order', async () => {
  const space = workspace();
  const before =
    '{\n  "blocks": {\n    "freelance": {\n      "hidden": true\n    }\n  },\n  "cv": "jane"\n}\n';
  writeFileSync(join(space.home, 'profiles', 'acme.json'), before);
  const again = await call(
    space,
    profileSet('acme', { cv: 'jane', blocks: { freelance: { hidden: true } } }),
  );
  assert.deepEqual(
    [again.exitCode, again.answer.result],
    [
      0,
      {
        name: 'acme',
        file: 'profiles/acme.json',
        bytes: before.length,
        replaces: false,
        unchanged: true,
        changes: { added: [], changed: [], removed: [], more: 0 },
        cv: 'jane',
        fits: true,
        layout: [],
      },
    ],
  );
  assert.equal(stored(space, 'profiles', 'acme.json'), before);
});

// adx reads up to 1,048,576 characters from stdin; a profile or an edit is held to the byte limit
// of a stored file, counted as compact JSON.
test('profile set and an edit refuse an input past the byte limit of a stored file', async () => {
  const space = workspace();
  const long = 'x'.repeat(1_000_100);
  const cases: [string[], string][] = [
    [
      ['profile', 'set', '--profile', 'globex', '--input', '-'],
      JSON.stringify({ cv: 'jane', blocks: { awards: { title: long } } }),
    ],
    [['item', 'add', '--input', '-'], JSON.stringify({ block: 'interests', value: long })],
  ];
  for (const [argv, stdin] of cases) {
    const { exitCode, answer } = await call(space, argv, stdin);
    assert.deepEqual(
      [exitCode, answer.issues?.map(issue => [issue.code, issue.path])],
      [1, [['JSON_TOO_LARGE', undefined]]],
      argv.join(' '),
    );
  }
});

// The same checks plan runs, before anything is written: a refused profile is never stored.
test('profile set refuses a profile that does not fit its CV, and stores nothing', async () => {
  const space = workspace();
  const { pages, ...withoutPages } = JSON.parse(readFileSync(FIXTURE_URL, 'utf8'));
  const twice = {
    ...withoutPages,
    pages,
    blocks: [...withoutPages.blocks, withoutPages.blocks[0]],
  };
  writeFileSync(join(space.home, 'cvs', 'twice.json'), JSON.stringify(twice));
  writeFileSync(join(space.home, 'cvs', 'bare.json'), JSON.stringify(withoutPages));
  // The profile is the input, so its issues stand at its own fields, and those of the CV below cv.
  const cases: [string[], string | null, [string, string | undefined, string | undefined][]][] = [
    [
      profileSet('globex', { cv: 'jane', blocks: { nobody: { hidden: true } } }),
      null,
      [['UNKNOWN_BLOCK', 'blocks.nobody', `oriko show --cv jane --home ${space.home} --block`]],
    ],
    [
      profileSet('globex', { cv: 'jane', order: ['awards', 'nobody'] }),
      null,
      [['UNKNOWN_BLOCK', 'order.1', `oriko show --cv jane --home ${space.home} --block`]],
    ],
    [
      profileSet('globex', { cv: 'jane', blocks: { northwind: { bullets: ['a\nb'] } } }),
      null,
      [['INVALID_INPUT', 'blocks.northwind.bullets.0', 'oriko schema block']],
    ],
    [
      profileSet('globex', { cv: 'jane', blocks: { awards: { items: [{ note: 'x' }] } } }),
      null,
      [['INVALID_INPUT', 'cv.blocks.awards.items.0.title', 'oriko schema master']],
    ],
    [
      profileSet('globex', { cv: 'jane', blocks: { 'a.b': { hidden: true } } }),
      null,
      [['UNKNOWN_BLOCK', 'blocks.a.b', `oriko show --cv jane --home ${space.home} --block`]],
    ],
    [
      profileSet('globex', { cv: 'jane', blocks: { northwind: { employer: 'Elsewhere' } } }),
      null,
      [['FACT_CHANGED', 'blocks.northwind.employer', undefined]],
    ],
    [
      profileSet('globex', { cv: 'jane', order: ['cedar'] }),
      null,
      [['JOB_MOVED', 'order', undefined]],
    ],
    [
      profileSet('globex', { cv: 'twice', order: ['awards'] }),
      null,
      [['DUPLICATE_ID', 'cv.blocks.northwind', undefined]],
    ],
    [
      profileSet('globex', { cv: 'bare', order: ['awards'] }),
      null,
      [['INVALID_INPUT', 'cv.pages', 'oriko schema master']],
    ],
    [
      profileSet('globex', { cv: 'jane', colour: 'red' }),
      null,
      [['INVALID_INPUT', 'colour', 'oriko schema profile set']],
    ],
    [
      profileSet('../globex', { cv: 'jane' }),
      null,
      [['INVALID_INPUT', 'profile', 'oriko schema profile set']],
    ],
    // A call that names no field stores no empty profile, and piped text needs --input -.
    [
      ['profile', 'set', '--profile', 'globex', '--input', '{}'],
      null,
      [['NOTHING_TO_STORE', undefined, 'oriko schema profile set']],
    ],
    [
      ['profile', 'set', '--profile', 'globex'],
      '{"cv":"jane"}',
      [['NOTHING_TO_STORE', undefined, 'oriko schema profile set']],
    ],
  ];
  for (const [argv, stdin, expected] of cases) {
    const { exitCode, answer } = await call(space, argv, stdin);
    assert.deepEqual(
      [exitCode, answer.issues?.map(issue => [issue.code, issue.path, issue.command])],
      [1, expected],
      argv.join(' '),
    );
  }
  assert.equal(stored(space, 'profiles', 'globex.json'), null);
});

test('profile show answers a stored profile and its posting', async () => {
  const space = workspace();
  const job = join(space.cwd, 'job.txt');
  writeFileSync(job, 'Senior Go Engineer');
  writeFileSync(join(space.home, 'profiles', 'odd.json'), JSON.stringify({ colour: 'red' }));
  assert.deepEqual((await call(space, ['profile', 'show', '--profile', 'acme'])).answer, {
    ok: true,
    result: {
      name: 'acme',
      profile: { cv: 'jane', blocks: { freelance: { hidden: true } } },
      posting: null,
    },
    next: [
      {
        description: 'places every block on the pages',
        command: `oriko plan --profile acme --home ${space.home}`,
      },
    ],
  });
  await call(space, ['read', '--profile', 'globex', '--posting', job]);
  const posting = (await call(space, ['profile', 'show', '--profile', 'globex'])).answer;
  assert.deepEqual(posting.result, {
    name: 'globex',
    profile: null,
    posting: `---\nsource: "${job}"\nkind: text\n---\n\nSenior Go Engineer\n`,
  });
  // A posting without a profile counts as a name, and a stored profile must pass its schema; adx
  // lists every entry and follows no link, so a link and a directory are names it cannot read.
  symlinkSync('acme.json', join(space.home, 'profiles', 'link.json'));
  mkdirSync(join(space.home, 'profiles', 'directory.posting.md'));
  assert.deepEqual((await call(space, ['profile', 'show', '--profile'])).answer.result, {
    option: 'profile',
    values: [
      { value: 'acme' },
      { value: 'broken' },
      { value: 'directory' },
      { value: 'globex' },
      { value: 'link' },
      { value: 'odd' },
    ],
  });
  const refused = [
    await call(space, ['profile', 'show', '--profile', 'nobody']),
    await call(space, ['profile', 'show', '--profile', 'odd']),
    await call(space, ['profile', 'show', '--profile', 'link']),
    await call(space, ['profile', 'show', '--profile', 'directory']),
  ];
  assert.deepEqual(
    refused.map(({ answer }) => answer.issues?.map(issue => [issue.code, issue.path])),
    [
      [['NOT_IN_LIST', 'profile']],
      [['INVALID_INPUT', 'profile']],
      [['NOT_A_FILE', 'profile']],
      [['NOT_A_FILE', 'profile']],
    ],
  );
});
