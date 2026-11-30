// A refusal of the system on a source file goes to who can solve it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathIssue } from '../../read/files.ts';

const systemError = (code: string) => Object.assign(new Error(code), { code, syscall: 'open' });

// A path the caller changes fixes a refused path; anything else the system refuses, a full disk
// or a code nobody planned for, is the person's to solve: it holds no issue, and readBounded
// hands its error to adx, which answers SYSTEM_REFUSED.
test('a refusal of the system goes to the caller for a path, else to the person', () => {
  const codes = ['ENOENT', 'EACCES', 'ENOTDIR', 'ENOSPC', 'EIO', 'EUNPLANNED'].map(code => [
    code,
    pathIssue(systemError(code), '/x', { role: 'resume', source: 'x' })?.[0].code,
  ]);
  assert.deepEqual(codes, [
    ['ENOENT', 'SOURCE_NOT_FOUND'],
    ['EACCES', 'SOURCE_REFUSED'],
    ['ENOTDIR', 'SOURCE_REFUSED'],
    ['ENOSPC', undefined],
    ['EIO', undefined],
    ['EUNPLANNED', undefined],
  ]);
});
