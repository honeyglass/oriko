/**
 * The commands `oriko item add|update|remove|move` on adx: one item inside a block of a CV.
 *
 * add, update, remove, move: the commands, which the tool lists under the words item ….
 *
 * An item is a bullet of a job, a skill of a list, a rated skill or an entry, by the kind of its
 * block, so apply.ts checks the value once it found the block.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['item', 'add', '--input', '{"block":"libraries","value":"Vitest"}']);
 */
import { oversized } from '../core/issues.ts';
import { effect } from '../core/options.ts';
import { apply } from './apply.ts';
import { INPUT } from './edit.schema.ts';
import { saved } from './save.ts';

export const add = effect({
  description: 'adds a bullet, a skill or an entry to a block',
  input: INPUT['item add'],
  example: { block: 'libraries', value: 'Vitest' },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'item add', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const update = effect({
  description: 'changes one item of a block',
  input: INPUT['item update'],
  example: { block: 'libraries', index: 0, value: 'Express' },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'item update', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const remove = effect({
  description: 'removes one item of a block',
  input: INPUT['item remove'],
  example: { block: 'libraries', index: 0 },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'item remove', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});

export const move = effect({
  description: 'moves one item inside its block',
  input: INPUT['item move'],
  example: { block: 'libraries', index: 1, to: 0 },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'item move', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});
