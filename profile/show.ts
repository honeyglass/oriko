/**
 * The command `oriko profile show` on adx: the stored profile of one posting, and the posting.
 *
 * show: the command, which the tool lists under the words profile show.
 *
 * `oriko read` stores a posting before its profile exists, so a name counts when it has a
 * profile or a posting, and adx refuses any other before the command runs. Both files are read
 * through the root `home`, each with its byte limit; the profile is checked against its schema.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['profile', 'show', '--profile', 'acme']);
 */
import { multiline } from '@honeyglass/adx';
import { z } from 'zod';
import { Id, Profile } from '../core/cv.schema.ts';
import { FILE_LIMITS } from '../core/files.limits.ts';
import { home, postingFile, profileFile } from '../core/home.ts';
import { parseStored } from '../core/load.ts';
import { read } from '../core/options.ts';

// The steps after it, to profile set and to plan, stand in cli/next.ts, beside plan.
export const show = read({
  description: 'shows a stored profile and the posting read for it',
  global: false,
  input: z.object({ profile: Id.describe('the name of the profile') }),
  example: { profile: 'acme' },
  values: { profile: shown },
  output: z.object({
    name: Id.describe('the name of the profile'),
    profile: Profile.nullable().describe('the stored profile, or null'),
    posting: multiline().nullable().describe('the posting read for it, as Markdown, or null'),
  }),
  run: async ({ profile: name }, { refuse }) => {
    const stored = profileFile(name, 'profile');
    const profile = stored.exists ? await parseStored('profile', stored) : null;
    if (Array.isArray(profile)) return refuse(...profile);
    const posting = postingFile(name);
    const text = posting.exists ? await posting.text(FILE_LIMITS.readBytes) : null;
    return { name, profile, posting: text };
  },
});

// The names with a profile or a posting, each once.
async function shown() {
  const stored = await home.list('profiles', '.json', { at: home, label: 'profile' });
  const postings = await home.list('profiles', '.posting.md', { at: home, label: 'posting' });
  const names = new Set([...stored, ...postings].map(file => file.stem));
  return [...names].sort().map(value => ({ value }));
}
