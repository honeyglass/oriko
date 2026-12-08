/**
 * The issues of a failed schema, raised as INVALID_INPUT through adx's check.
 *
 * schemaIssues: the issues of a failed safeParse, each at its place below the path it is given.
 * schemaIssue: one such issue at a place, naming the schema that place lies in; issues.ts
 * places an issue at a field of the call through it.
 *
 * @example if (parsed.success === false) return schemaIssues(parsed.error, [FILE]);
 */
import { RefusalError } from '@honeyglass/utils/ts';
import { z } from 'zod';
import { check } from './adx.ts';
import type { Issue } from './adx.ts';
import type { Issues, Path } from './issues.ts';

/**
 * adx owns INVALID_INPUT, so only its check() raises it: with a part that always fails with the
 * message. The issue stands in a stored file, whose place gives it its schema (placedIn).
 *
 * @param error - the error of a failed safeParse
 * @param at - where the checked value stands: FILE, then its place in the file
 * @returns one INVALID_INPUT issue per issue of the schema, each at its place below `at`
 * @throws a bug refusal for an error that names no issue
 */
export function schemaIssues<F extends string>(error: z.ZodError, at: Path<F>): Issues<F> {
  const [first, ...rest] = error.issues.map(found =>
    schemaIssue([...at, ...found.path.map(String)] as const, found.message, z.never()),
  );
  if (first === undefined) throw notRaised('a failed schema names no issue');
  return [first, ...rest];
}

export function schemaIssue<F extends string>(
  path: Path<F>,
  message: string,
  as: z.ZodType,
): Issue<F> {
  const { issues } = check(z.never(message), undefined, path, { as });
  const [issue] = issues ?? [];
  if (issue !== undefined) return issue;
  throw notRaised('the check of adx passed a part that always fails');
}

const notRaised = (reason: string) =>
  new RefusalError({
    kind: 'bug',
    step: 'schemaIssues',
    reason,
    next: 'stop and tell the person; the maintainer of oriko fixes core/issues.schema.ts',
    state: 'Nothing was written.',
  });
