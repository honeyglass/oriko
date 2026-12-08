/**
 * The tool oriko on adx: what it is, its directories, its commands and where a caller starts.
 *
 * oriko: the tool, whose main() runs one call.
 *
 * adx reads the call, checks it, guards the directories, the one remote, the open web, and the one
 * program, LibreOffice, and answers; `oriko schema` is adx's own command, made from these
 * declarations. The skill is named here and lives in `.claude/skills/oriko/`; the tool never
 * reads it.
 *
 * @example await oriko.main();
 */
import { tool } from '@honeyglass/adx';
import { set as photoSet } from '../classic/photo.ts';
import { Block, ContactItem, Item, Master, Profile } from '../core/cv.schema.ts';
import { assets, cvNames, files, here, home, profileNames, work } from '../core/home.ts';
import { options } from '../core/options.ts';
import { init } from '../cv/init.ts';
import { cvs } from '../cv/list.ts';
import { show } from '../cv/show.ts';
import { commands as edit } from '../edit/commands.ts';
import { soffice } from '../pdf/convert.ts';
import { profiles } from '../profile/list.ts';
import { set as profileSet } from '../profile/set.ts';
import { show as profileShow } from '../profile/show.ts';
import { read } from '../read/documents.ts';
import { web } from '../read/sources.ts';
import { build, preview } from './build.ts';
import { hints } from './hints.ts';
import { next } from './next.ts';
import { plan } from './plan.ts';

export const oriko = tool({
  name: 'oriko',
  version: '0.1.0',
  description:
    'builds a two-column CV as .docx or PDF from a master file and a profile per job posting',
  skill: 'oriko',
  roots: [home, work, here, files, assets],
  remotes: [web],
  programs: [soffice],
  global: options,
  // What a caller writes and no command takes whole, so an INVALID_INPUT issue inside one names its
  // schema, such as `oriko schema item`; adx knows a schema by its value, the one the input or
  // check() names. block, item and contact share their word with a group: `oriko schema block`
  // is the schema, `oriko schema block add` the command.
  schemas: { master: Master, profile: Profile, block: Block, item: Item, contact: ContactItem },
  commands: {
    cvs,
    init,
    show,
    profiles,
    plan,
    preview,
    build,
    read,
    profile: { set: profileSet, show: profileShow },
    photo: { set: photoSet },
    ...edit,
  },
  next,
  hints,
  start,
});

/**
 * Where to start depends on what the data directory holds: no CV, CVs only, or CVs and profiles.
 * The answer itself holds none of it, since `oriko cvs` and `oriko profiles` list it.
 *
 * @returns the first steps of `oriko` alone
 */
async function start() {
  if ((await cvNames()).length === 0) return [read.step().requires('resume'), init.step()];
  const posting = read.step().requires('posting', 'profile');
  return (await profileNames()).length === 0 ? [cvs.step(), posting] : [profiles.step(), posting];
}
