/**
 * The commands `oriko contact add|update|remove|move` on adx: one contact line of a CV.
 *
 * add, update, remove, move: the commands, which the tool lists under the words contact ….
 *
 * @example const { exitCode, stdout } = await run(oriko, ['contact', 'remove', '--input', '{"index":0}']);
 */
import { oversized } from '../core/issues.ts';
import { effect } from '../core/options.ts';
import { apply } from './apply.ts';
import { INPUT } from './edit.schema.ts';
import { saved } from './save.ts';

export const add = effect({
  description: 'adds a contact line',
  input: INPUT['contact add'],
  example: { value: { icon: 'mail', lines: ['jane@example.org'] } },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'contact add', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const update = effect({
  description: 'changes a contact line',
  input: INPUT['contact update'],
  example: { index: 0, value: { lines: ['jane@example.org'] } },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'contact update', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const remove = effect({
  description: 'removes a contact line',
  input: INPUT['contact remove'],
  example: { index: 0 },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'contact remove', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const move = effect({
  description: 'moves a contact line',
  input: INPUT['contact move'],
  example: { index: 1, to: 0 },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'contact move', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});
