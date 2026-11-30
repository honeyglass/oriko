/**
 * What oriko's commands may and may not say to adx in the types: the path of a refusal, --page,
 * replace, the steps of a hint and an after.
 *
 * Each case that must compile stands as a plain statement; each case that must not compile has a
 * `@ts-expect-error` with a fragment of the one error it expects, which TSTyche checks. Run with
 * `pnpm test`, through TSTyche.
 *
 * @example pnpm exec tstyche tests/api/commands.api.tst.ts
 */
import { z } from 'zod';
import { describe, test } from 'tstyche';
import { after, effect, hint, list, paged, read } from '@honeyglass/adx';
import { build } from '../../cli/build.ts';
import { Id, Profile } from '../../core/cv.schema.ts';
import { work } from '../../core/home.ts';
import { unknownBlock } from '../../core/issues.ts';
import { cv, profile } from '../../core/options.ts';
import { init } from '../../cv/init.ts';
import { show } from '../../cv/show.ts';
import * as block from '../../edit/block.ts';
import { INPUT } from '../../edit/edit.schema.ts';

describe('the path of a refusal', () => {
  test('starts with a field of the call: the unknown block of plan stands below profile', () => {
    read({
      does: 'x',
      input: z.object({ cv, profile }),
      run: (_, { refuse }) => refuse(unknownBlock.at(['profile', 'blocks', 'nobody'])),
    });
    read({
      does: 'x',
      input: z.object({ cv, profile }),
      // blocks is no field of plan
      // @ts-expect-error Type '"blocks"' is not assignable to type 'Fields<
      run: (_, { refuse }) => refuse(unknownBlock.at(['blocks', 'nobody'])),
    });
  });

  test('of profile set is blocks.nobody, since it takes the parts of a profile as fields', () => {
    effect({
      does: 'x',
      input: z.object({ profile: Id, ...Profile.shape }),
      replace: false,
      plan: (_, { refuse }) => refuse(unknownBlock.at(['blocks', 'nobody'])),
    });
  });
});

describe('--page', () => {
  test('is free on an effect, as block move needs it, and taken on a list', () => {
    effect({
      does: 'x',
      input: INPUT['block move'],
      replace: false,
      plan: ({ page }) => ({ page }),
    });
    list({
      does: 'x',
      // a list has --page from adx
      // @ts-expect-error 'adx gives the command an option of this name'
      input: INPUT['block move'],
      item: z.object({ id: Id }),
      key: 'id',
      outline: [],
      run: (_, { page }) => paged([], page),
    });
  });
});

describe('replace', () => {
  test("stands once at the command, as build says 'always'; a write has no option for it", () => {
    effect({
      does: 'x',
      input: z.object({ cv }),
      replace: 'always',
      plan: (_, { files }) => {
        const docx = work.file('cv.docx', { at: work, as: 'CV' });
        // files.write takes no replaces option
        // @ts-expect-error 'replaces' does not exist in type
        return files.write(docx, 'x', { replaces: 'always' });
      },
    });
  });
});

describe('a step of a hint', () => {
  test('carries a field of the refused call, and only a field of its own command', () => {
    hint(unknownBlock, () => show.step().carry('cv', 'profile'));
    // show has no field cvs
    // @ts-expect-error Argument of type '"cvs"' is not assignable
    hint(unknownBlock, () => show.step().carry('cvs'));
  });

  test('lists the values of a field, and only of a field with a source in values', () => {
    hint(unknownBlock, () => show.step().carry('cv').lists('block'));
    // show has no field blocks
    // @ts-expect-error Argument of type '"blocks"' is not assignable
    hint(unknownBlock, () => show.step().lists('blocks'));
    // block move has a field id, and no source for it
    // @ts-expect-error Argument of type '"id"' is not assignable to parameter of type '"cv"'
    hint(unknownBlock, () => block.move.step().lists('id'));
  });

  test('lists no field it gives a value or still needs', () => {
    // a step that gives block a value cannot also list it
    // @ts-expect-error Argument of type '"block"' is not assignable
    hint(unknownBlock, () => show.step({ block: 'awards' }).lists('block'));
    // a field the step still needs is not one it lists
    // @ts-expect-error Argument of type '"block"' is not assignable
    hint(unknownBlock, () => show.step().needs('block').lists('block'));
    // a field the step lists is not one it still needs
    // @ts-expect-error Argument of type '"block"' is not assignable
    hint(unknownBlock, () => show.step().lists('block').needs('block'));
  });
});

describe('one after for a list of commands', () => {
  test('takes a function that fits every command of the list', () => {
    after([block.add, block.move], (out, { cv }) => (out.fits ? [build.step({ cv })] : []));
    // init answers no fits, so the function does not fit every command
    // @ts-expect-error Property 'fits' does not exist on type
    after([block.add, init], out => (out.fits ? [build.step()] : []));
    // block move has no field block, so the function does not fit every command
    // @ts-expect-error Property 'block' does not exist on type 'All<
    after([block.add, block.move], (_, { block }) => [show.step({ block: block.id })]);
  });

  test('names one command at least', () => {
    // @ts-expect-error Source has 0 element(s) but target requires 1
    after([], () => []);
  });
});
