/**
 * What oriko's commands may and may not say to adx in the types: the path of a refusal, --page,
 * replace, the steps of a hint and an after.
 *
 * Each case is an `expect(...).type` assertion. A refused call stands beside a valid form of the
 * same call, so the refusal cannot pass for an unrelated reason. Run with `pnpm test`, through
 * TSTyche.
 *
 * @example pnpm exec tstyche tests/api/commands.api.tst.ts
 */
import { z } from 'zod';
import { describe, expect, test } from 'tstyche';
import { after, effect, hint, list, paged, read } from '@honeyglass/adx';
import type { Page } from '@honeyglass/adx';
import { build } from '../../cli/build.ts';
import { Id, Profile } from '../../core/cv.schema.ts';
import { work } from '../../core/home.ts';
import { unknownBlock } from '../../core/issues.ts';
import { cv, profile } from '../../core/options.schema.ts';
import { init } from '../../cv/init.ts';
import { show } from '../../cv/show.ts';
import * as block from '../../edit/block.ts';
import { INPUT } from '../../edit/edit.schema.ts';

describe('the path of a refusal', () => {
  test('starts with a field of the call: the unknown block of plan stands below profile', () => {
    read({
      description: 'x',
      input: z.object({ cv, profile }),
      run: (_, { refuse }) => {
        expect(refuse).type.toBeCallableWith(unknownBlock.at(['profile', 'blocks', 'nobody']));
        // blocks is no field of plan
        expect(refuse).type.not.toBeCallableWith(unknownBlock.at(['blocks', 'nobody']));
        return refuse(unknownBlock.at(['profile', 'blocks', 'nobody']));
      },
    });
  });

  test('of profile set is blocks.nobody, since it takes the parts of a profile as fields', () => {
    effect({
      description: 'x',
      input: z.object({ profile: Id, ...Profile.shape }),
      replace: false,
      plan: (_, { refuse }) => {
        expect(refuse).type.toBeCallableWith(unknownBlock.at(['blocks', 'nobody']));
        return refuse(unknownBlock.at(['blocks', 'nobody']));
      },
    });
  });
});

describe('--page', () => {
  test('is free on an effect, as block move needs it, and taken on a list', () => {
    // toBeCallableWith gives a callback no context, so each callback names the input it takes
    expect(effect).type.toBeCallableWith({
      description: 'x',
      input: INPUT['block move'],
      replace: false,
      plan: ({ page }: z.output<(typeof INPUT)['block move']>) => ({ page }),
    });
    expect(list).type.toBeCallableWith({
      description: 'x',
      input: z.object({ cv }),
      item: z.object({ id: Id }),
      key: 'id',
      fields: [],
      run: (_: unknown, { page }: { page: Page }) => paged([], page),
    });
    // a list has --page from adx
    expect(list).type.not.toBeCallableWith({
      description: 'x',
      input: INPUT['block move'],
      item: z.object({ id: Id }),
      key: 'id',
      fields: [],
      run: (_: unknown, { page }: { page: Page }) => paged([], page),
    });
  });
});

describe('replace', () => {
  test("stands once at the command, as build says 'always'; a write has no option for it", () => {
    effect({
      description: 'x',
      input: z.object({ cv }),
      replace: 'always',
      plan: (_, { files }) => {
        const docx = work.file('cv.docx', { at: work, label: 'CV' });
        expect(files.write).type.toBeCallableWith(docx, 'x');
        // files.write takes no replaces option
        expect(files.write).type.not.toBeCallableWith(docx, 'x', { replaces: 'always' });
        return files.write(docx, 'x');
      },
    });
  });
});

describe('a step of a hint', () => {
  test('carries a field of the refused call, and only a field of its own command', () => {
    expect(hint).type.toBeCallableWith(unknownBlock, () => show.step().carry('cv', 'profile'));
    // show has no field cvs
    expect(show.step().carry).type.not.toBeCallableWith('cvs');
  });

  test('lists the values of a field, and only of a field with a source in values', () => {
    expect(hint).type.toBeCallableWith(unknownBlock, () => show.step().carry('cv').lists('block'));
    expect(show.step().lists).type.toBeCallableWith('block');
    // show has no field blocks
    expect(show.step().lists).type.not.toBeCallableWith('blocks');
    // cv is global input, whose source stands in core/options.ts, not in the values of block move
    expect(block.move.step().lists).type.not.toBeCallableWith('cv');
    // block move has a field id, and no source for it
    expect(block.move.step().lists).type.not.toBeCallableWith('id');
  });

  test('lists no field it gives a value or still requires', () => {
    expect(show.step({ cv: 'jane' }).lists).type.toBeCallableWith('block');
    // a step that gives block a value cannot also list it
    expect(show.step({ block: 'awards' }).lists).type.not.toBeCallableWith('block');
    expect(show.step().requires('cv').lists).type.toBeCallableWith('block');
    // a field the step still requires is not one it lists
    expect(show.step().requires('block').lists).type.not.toBeCallableWith('block');
    expect(show.step().lists('block').requires).type.toBeCallableWith('cv');
    // a field the step lists is not one it still requires
    expect(show.step().lists('block').requires).type.not.toBeCallableWith('block');
  });
});

describe('one after for a list of commands', () => {
  test('takes a function that fits every command of the list', () => {
    after([block.add, block.move], (out, { cv }) => {
      expect(out).type.toHaveProperty('fits');
      return out.fits ? [build.step({ cv })] : [];
    });
    // init answers no fits, so no function that reads it fits every command
    after([block.add, init], out => {
      expect(out).type.not.toHaveProperty('fits');
      return [build.step()];
    });
    // block move has no field block, so no function that reads it fits every command
    after([block.add, block.move], (_, call) => {
      expect(call).type.toHaveProperty('cv');
      expect(call).type.not.toHaveProperty('block');
      return [];
    });
  });

  test('names one command at least', () => {
    expect(after).type.toBeCallableWith([block.add], () => []);
    expect(after).type.not.toBeCallableWith([], () => []);
  });
});
