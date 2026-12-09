/**
 * The steps on adx that lead from one folder into another, where the features meet.
 *
 * next: the steps the tool adds after a command of a feature, with after().
 *
 * A feature imports no other feature, and plan and build live in cli/, so the next steps of a
 * feature that name them stand here.
 *
 * @example tool({ ..., next });
 */
import * as classic from '#classic';
import { after, schema } from '#core';
import { cvs, init, show } from '#cv';
import * as edit from '#edit';
import * as profile from '#profile';
import { read } from '#read';
import { build, preview } from './build.ts';
import { plan } from './plan.ts';

// The one step after every edit: a CV that still fits its pages is ready to draw and to build;
// with a profile that no longer fits it, plan names what to fix, carrying --profile.
function fitted(out: { fits: boolean }, input: { profile?: string | undefined }) {
  if (out.fits) return [preview.step(), build.step()];
  return input.profile === undefined ? [] : [plan.step()];
}

export const next = [
  after(cvs, () => [profile.profiles.step()]),
  // A new CV is empty and names the placeholder photo.
  after(init, (_, { cv }) => [
    edit.commands.contact.add.step({ cv }),
    edit.commands.block.add.step({ cv }),
    classic.set.step({ cv }),
  ]),
  after(classic.set, () => [build.step()]),
  after(
    [
      edit.commands.block.add,
      edit.commands.block.update,
      edit.commands.block.remove,
      edit.commands.block.move,
      edit.commands.item.add,
      edit.commands.item.update,
      edit.commands.item.remove,
      edit.commands.item.move,
      edit.commands.cv.update,
      edit.commands.contact.add,
      edit.commands.contact.update,
      edit.commands.contact.remove,
      edit.commands.contact.move,
    ],
    fitted,
  ),
  // Without a profile, the schema of one comes first.
  after(profile.profiles, out =>
    out.items.length === 0 ? [schema.step('profile')] : [plan.step().requires('profile')],
  ),
  after(profile.set, (out, input) =>
    out.fits
      ? [preview.step({ profile: input.profile }), build.step({ profile: input.profile })]
      : [],
  ),
  // A posting without a profile leads to storing one, which names its fields.
  after(profile.show, out =>
    out.profile === null
      ? [profile.set.step({ profile: out.name }).requires('cv', 'blocks')]
      : [plan.step({ profile: out.name })],
  ),
  after(read, readSteps),
];

// A posting leads to storing its profile, notes to the CV they belong to, an old CV to a new one.
function readSteps(out: {
  profile?: string | undefined;
  cv?: string | undefined;
  posting?: object | undefined;
}) {
  const posting =
    out.posting === undefined || out.profile === undefined
      ? []
      : [
          schema.step('profile'),
          profile.set.step({ profile: out.profile }).requires('cv', 'blocks'),
        ];
  const notes = out.cv === undefined ? [] : [show.step({ cv: out.cv })];
  const steps = [...posting, ...notes];
  return steps.length > 0 ? steps : [init.step(), schema.step('init')];
}
