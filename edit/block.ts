/**
 * The commands `oriko block add|update|remove|move` on adx: a whole block of a CV.
 *
 * add, update, remove, move: the commands, which the tool lists under the words block ….
 *
 * @example const { exitCode, stdout } = await run(oriko, ['block', 'remove', '--input', '{"id":"awards"}']);
 */
import { oversized } from '../core/issues.ts';
import { effect } from '../core/options.ts';
import { apply } from './apply.ts';
import { INPUT } from './edit.schema.ts';
import { saved } from './save.ts';

export const add = effect({
  description: 'adds a block, such as a job or a skill group',
  input: INPUT['block add'],
  example: { block: { id: 'tools', kind: 'list', section: 'Tools', items: ['Vim'] } },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'block add', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const update = effect({
  description: 'changes fields of a block',
  input: INPUT['block update'],
  example: { id: 'libraries', set: { title: 'Frameworks' } },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'block update', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const remove = effect({
  description: 'removes a block',
  input: INPUT['block remove'],
  example: { id: 'awards' },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'block remove', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const move = effect({
  description: 'moves a block, or pins it to a page',
  input: INPUT['block move'],
  example: { id: 'awards', before: 'interests' },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'block move', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});
