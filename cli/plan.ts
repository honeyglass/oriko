/**
 * The command `oriko plan` on adx: which block of a CV lands on which page.
 *
 * plan: the command, which the tool lists under the word plan.
 *
 * @example const { exitCode, stdout } = await run(oriko, ['plan', '--profile', 'acme']);
 */
import { atFields, checked } from '../core/load.ts';
import { read } from '../core/options.ts';
import { Plan } from '../core/place.schema.ts';
import { place } from '../core/place.ts';
import { build, preview } from './build.ts';

export const plan = read({
  description: 'places every block on the pages',
  example: {},
  output: Plan,
  run: async ({ cv, profile }, { refuse }) => {
    const loaded = await checked(cv, profile, atFields);
    if (Array.isArray(loaded)) return refuse(...loaded);
    const placed = place(loaded);
    return Array.isArray(placed) ? refuse(...placed) : placed;
  },
  next: () => [preview.step(), build.step()],
});
