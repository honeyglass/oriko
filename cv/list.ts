/**
 * The command `oriko cvs` on adx: every CV of the data directory, and whether it fits its pages.
 *
 * cvs: the list, which the tool lists under the word cvs.
 *
 * A CV is checked and placed, and the list answers what keeps it from fitting instead of
 * refusing: a refusal of adx for the read of one stored file, such as a file that holds no JSON
 * or may not be read, becomes the codes of that CV. Any other error is a bug and ends the call.
 * The key is the name, and the fields hold every other field, so no command shows one.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['cvs']);
 */
import { Refused, paged } from '@honeyglass/adx';
import { $try } from '@honeyglass/utils/ts';
import { z } from 'zod';
import { check } from '../core/check.ts';
import { Language } from '../core/cv.schema.ts';
import { cvFile, cvNames, home } from '../core/home.ts';
import { noStoredCv, storedJson } from '../core/load.ts';
import { list } from '../core/options.ts';
import { pagePlan } from '../core/place.ts';
import { show } from './show.ts';

const Listed = z.object({
  name: z.string().describe('the name of the CV'),
  language: Language.optional().describe('its language, such as en'),
  person: z.string().optional().describe('the first and the last name'),
  fits: z.boolean().describe('whether it fits its pages'),
  pages: z.number().optional().describe('the pages it fills, when it fits'),
  issues: z.array(z.string()).optional().describe('the codes of what keeps it from fitting'),
});

// The step after it, profiles, lies in profile/ and stands in cli/next.ts.
export const cvs = list({
  description: 'lists the CVs and whether each fits its pages',
  global: false,
  item: Listed,
  key: 'name',
  fields: ['language', 'person', 'fits', 'pages', 'issues'],
  run: async (_, { page, refuse }) => {
    const names = await cvNames();
    if (names.length === 0) return refuse(noStoredCv());
    const listed = [];
    for (const name of names) listed.push(await listedOf(name));
    return paged(listed, page);
  },
  // With one CV the step names it; with several the caller picks one.
  next: ({ items: [only, ...more] }) =>
    only !== undefined && more.length === 0
      ? [show.step({ cv: only.name })]
      : [show.step().requires('cv')],
});

/**
 * @param name - the name of a stored CV
 * @returns the CV with its language and person and the pages it fills, or the codes that keep
 *   it from fitting
 */
async function listedOf(name: string) {
  const read = await $try(storedJson(cvFile(name, home)));
  if (read.error instanceof Refused) return unfit(name, read.error.issues);
  if (read.error !== null) throw read.error;
  const checked = check(read.data);
  if (Array.isArray(checked)) return unfit(name, checked);
  const placed = pagePlan(checked);
  if (Array.isArray(placed)) return unfit(name, placed);
  const { language, person } = checked;
  const pages = placed.pages.length;
  return { name, language, person: `${person.firstName} ${person.lastName}`, fits: true, pages };
}

const unfit = (name: string, issues: readonly { code: string }[]) => ({
  name,
  fits: false,
  issues: issues.map(found => found.code),
});
