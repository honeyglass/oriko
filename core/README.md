# core/

What every feature shares: the schema of a CV, the rules it must follow, and how pages are planned.

A CV enters oriko as a JSON file. Before anything uses it, `core/` checks it in layers, the schema
first, and refuses it with every problem of the first layer that fails. It then plans the pages:
which block stands on which page, each block whole, with heights estimated from the text. The
classic and the terminal style (`--style`) both build on that plan, so the preview and the files
always agree.

It also holds what several features need alike: finding the data directory, `--cv` and
`--profile`, which most commands take, and the codes several features raise. `core/` imports
nothing from the other folders, so every feature can rely on it.

## Modules

- `cv.schema.ts`: describes the schema of a CV, a profile and every kind of block, and refuses a
  text with hidden characters.
- `cv.limits.ts`: lists the four block kinds, the column each one sits in, the contact icons and
  the largest sizes a CV may have.
- `check.ts`: checks a CV and its profile, applies the profile, and gives back the CV to build or
  the list of problems.
- `files.limits.ts`: sets how large the JSON input, a photo, and a posting, notes or an old CV may
  be.
- `metrics.ts`: holds every distance of the page, so the estimate and the finished file use the
  same numbers.
- `measure.ts`: estimates how tall a block is from its text alone.
- `zip.ts`: makes a finished .docx the same bytes for the same input, and sets the photo line so
  Google Docs lays it out right.
- `home.ts`: names the directories oriko uses for adx, with what each holds: the data directory, the
  working directory, the directories of the files a person names, which oriko only reads, and
  `assets/` of the package; and the CV, profile and posting files in the data directory, each with
  the field its refusals stand at.
- `issues.ts`: declares the codes `core/` and several folders raise on adx, holds the input to
  the byte limit of a stored file, and places an issue of the check or of the page plan below
  the field that names its file.
- `load.ts`: reads the CV and the profile a command on adx names, picks the CV and checks both,
  with a refusal of either file at its field, or at the data directory in a list; it also reads the
  CV an edit changes, a new profile belongs to, or `show` outlines.
- `options.ts`: declares `--cv` and `--profile` once, as the input most commands share, with the
  one text each has, and gives the features the three kinds of command that take it.
- `place.ts`: plans the pages: it puts each block whole on a page, or names the blocks that do not
  fit; it describes the plan as a schema, decides which of the two files an issue lies in, the
  issue of the photo included, and says whether a CV an edit changed still fits its pages, with
  the profile the call names.
- `sources.ts`: lists the stored CVs and profiles, the values `--cv` and `--profile` take, and
  the blocks of one CV, the values of `--block`, or refuses with what keeps that CV from being read.

## Example

```ts
import { atFields, checked } from '../core/load.ts';
import { place } from '../core/place.ts';

const loaded = await checked(cv, profile, atFields);
if (Array.isArray(loaded)) return refuse(...loaded);
const placed = place(loaded);
return Array.isArray(placed) ? refuse(...placed) : placed;
```

A command on adx checks the CV first and plans the pages from it; each step gives back its value
or the issues, which the command refuses with. `check.ts` and `place.ts` know no field of the
call, so they raise each issue at its place in the file, and `issues.ts` places it below the
field that names the file. An edit answers what does not fit as data, read back from the issue.

## Connections

- **Uses:** nothing outside itself.
- **Used by:**
  - [classic/](../classic/README.md): imports `cv.limits.ts`, `cv.schema.ts`, `files.limits.ts`,
    `home.ts`, `issues.ts`, `load.ts`, `measure.ts`, `metrics.ts`, `options.ts`, `place.ts`,
    `zip.ts`
  - [cli/](../cli/README.md): imports `cv.schema.ts`, `files.limits.ts`, `home.ts`, `issues.ts`,
    `load.ts`, `options.ts`, `place.ts`
  - [cv/](../cv/README.md): imports `check.ts`, `cv.limits.ts`, `cv.schema.ts`, `files.limits.ts`,
    `home.ts`, `issues.ts`, `load.ts`, `options.ts`, `place.ts`, `sources.ts`
  - [edit/](../edit/README.md): imports `check.ts`, `cv.limits.ts`, `cv.schema.ts`,
    `files.limits.ts`, `home.ts`, `issues.ts`, `load.ts`, `options.ts`, `place.ts`
  - [pdf/](../pdf/README.md): imports `home.ts`
  - [profile/](../profile/README.md): imports `check.ts`, `cv.schema.ts`, `files.limits.ts`,
    `home.ts`, `issues.ts`, `load.ts`, `options.ts`, `place.ts`, `sources.ts`
  - [read/](../read/README.md): imports `cv.schema.ts`, `files.limits.ts`, `home.ts`, `issues.ts`,
    `load.ts`, `options.ts`, `sources.ts`
  - [terminal/](../terminal/README.md): imports `cv.limits.ts`, `cv.schema.ts`, `metrics.ts`,
    `place.ts`, `zip.ts`

---

[← Back to the README](../README.md)
