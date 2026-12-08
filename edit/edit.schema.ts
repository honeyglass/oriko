/**
 * The input of every edit command on adx: the edit itself.
 *
 * INPUT, EditName, Input: one schema per command, by the command's name, the names, and the
 * input of one command, past its schema.
 *
 * adx adds the global `--cv` and `--profile` of core/options.ts, which name the CV, so a call
 * reads as before: `oriko block move --cv jane --input '{"id":"awards","page":2}'`. A part whose
 * schema the kind of a stored block picks, such as an item, says `unknown` here, and apply.ts
 * checks it once it found the block.
 *
 * @example const input = INPUT['block move'];
 */
import { z } from 'zod';
import { CV_LIMITS } from '../core/cv.limits.ts';
import { Block, ContactItem, Id, Language, Page, Text } from '../core/cv.schema.ts';

const index = z.int().min(0).max(CV_LIMITS.items);

export const INPUT = {
  'block add': z.strictObject({ block: Block, before: Id.optional(), after: Id.optional() }),
  'block update': z.strictObject({ id: Id, set: z.record(z.string(), z.unknown()) }),
  'block remove': z.strictObject({ id: Id }),
  // `page` stays a field: adx reserves the name only on a list, which has adx's --page.
  'block move': z.strictObject({
    id: Id,
    before: Id.optional(),
    after: Id.optional(),
    page: Page.nullable().optional(),
  }),
  'item add': z.strictObject({ block: Id, value: z.unknown(), index: index.optional() }),
  'item update': z.strictObject({ block: Id, index, value: z.unknown() }),
  'item remove': z.strictObject({ block: Id, index }),
  'item move': z.strictObject({ block: Id, index, to: index }),
  'cv update': z.strictObject({
    language: Language.optional(),
    pages: Page.optional(),
    person: z.strictObject({ firstName: Text, lastName: Text, role: Text }).partial().optional(),
    contact: z.strictObject({ title: Text }).optional(),
  }),
  'contact add': z.strictObject({ value: ContactItem, index: index.optional() }),
  // A change of a contact line is a part of one, and only the whole schema stands in `schemas`.
  'contact update': z.strictObject({ index, value: z.unknown() }),
  'contact remove': z.strictObject({ index }),
  'contact move': z.strictObject({ index, to: index }),
};

export type EditName = keyof typeof INPUT;
export type Input<N extends EditName> = z.output<(typeof INPUT)[N]>;
