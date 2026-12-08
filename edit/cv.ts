/**
 * The command `oriko cv update` on adx: the language, the pages, the person and the contact title.
 *
 * update: the command, which the tool lists under the words cv update.
 *
 * The photo stays out of reach here: `oriko photo set` writes the picture and its path together.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['cv', 'update', '--input', '{"pages":1}']);
 */
import { oversized } from '../core/issues.ts';
import { effect } from '../core/options.ts';
import { apply } from './apply.ts';
import { INPUT } from './edit.schema.ts';
import { saved } from './save.ts';

export const update = effect({
  description: 'changes the language, the pages, the person or the contact title',
  input: INPUT['cv update'],
  example: { language: 'de' },
  check: oversized,
  replace: false,
  plan: async ({ cv, profile, ...edit }, { files, refuse }) => {
    const done = await saved(cv, profile, files, master => apply(master, 'cv update', edit));
    return Array.isArray(done) ? refuse(...done) : done;
  },
});
