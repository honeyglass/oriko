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
import { after, schema } from '@honeyglass/adx';
import { set as photoSet } from '../classic/photo.ts';
import { init } from '../cv/init.ts';
import { cvs } from '../cv/list.ts';
import { show } from '../cv/show.ts';
import { commands as edit } from '../edit/commands.ts';
import { profiles } from '../profile/list.ts';
import { set as profileSet } from '../profile/set.ts';
import { show as profileShow } from '../profile/show.ts';
import { read } from '../read/documents.ts';
import { build, preview } from './build.ts';
import { plan } from './plan.ts';

// The one step after every edit: a CV that still fits its pages is ready to draw and to build;
// with a profile that no longer fits it, plan names what to fix, carrying --profile.
function fitted(out: { fits: boolean }, { profile }: { profile?: string | undefined }) {
  if (out.fits) return [preview.step(), build.step()];
  return profile === undefined ? [] : [plan.step()];
}

export const next = [
  after(cvs, () => [profiles.step()]),
  // A new CV is empty and names the placeholder photo.
  after(init, (_, { cv }) => [
    edit.contact.add.step({ cv }),
    edit.block.add.step({ cv }),
    photoSet.step({ cv }),
  ]),
  after(photoSet, () => [build.step()]),
  after(
    [
      edit.block.add,
      edit.block.update,
      edit.block.remove,
      edit.block.move,
      edit.item.add,
      edit.item.update,
      edit.item.remove,
      edit.item.move,
      edit.cv.update,
      edit.contact.add,
      edit.contact.update,
      edit.contact.remove,
      edit.contact.move,
    ],
    fitted,
  ),
  // Without a profile, the schema of one comes first.
  after(profiles, out =>
    out.items.length === 0 ? [schema.step('profile')] : [plan.step().requires('profile')],
  ),
  after(profileSet, (out, { profile }) =>
    out.fits ? [preview.step({ profile }), build.step({ profile })] : [],
  ),
  // A posting without a profile leads to storing one, which names its fields.
  after(profileShow, out =>
    out.profile === null
      ? [profileSet.step({ profile: out.name }).requires('cv', 'blocks')]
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
          profileSet.step({ profile: out.profile }).requires('cv', 'blocks'),
        ];
  const notes = out.cv === undefined ? [] : [show.step({ cv: out.cv })];
  const steps = [...posting, ...notes];
  return steps.length > 0 ? steps : [init.step(), schema.step('init')];
}
