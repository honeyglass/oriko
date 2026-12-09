# oriko

A CLI that keeps master CVs as JSON, tailors one profile per job posting, and builds .docx and PDF.

## Folders

The code is cut by feature, not by layer, so a change to one feature touches one folder.
bin/oriko.ts never moves: install.sh links to it. tools/ holds maintainer tools, not part of the CLI.
node/ is the adapter to Node, the one folder of code that imports a module of Node; cli/ imports it.

## Import rules

A feature folder (cv, profile, edit, read, classic, terminal, pdf) imports only from core/ and from
itself, and core/ only from core/, so features stay independent and core stays a base. cli/ is the
shell and the only folder that combines several features. node/ follows the rule of a feature, so
neither core/ nor a feature imports it.

Each folder of code (core/, cli/, node/ and every feature) has an index.ts, its door, which exports
what the other folders may use. Every file outside the folder, a file at the root too, imports it
as `#<folder>`, through the one "imports" line of package.json; the files of a folder import each
other by relative path, never through their own `#<folder>`. The tests import through the doors
too, except an internals test, which imports by path the one file it is named after; tools/ has no
door, and the tests import it by relative path.

A library enters a folder through one file, by its name, and no file passes a library on by an
export but core/adx.ts, though the declared type of a value, a parameter or a result may name a
library type; a `*.schema.ts` file may name a type of zod in a type alias or an interface it
exports. zod stands only in `*.schema.ts` files, @honeyglass/adx only in core/adx.ts, which
re-exports what the code uses of it, and @honeyglass/utils/ts in any file. Of the code, only
node/ imports a module of Node, as `node:<name>`, and none loads one with process.getBuiltinModule;
tests/ and tools/ do both as they need. Of the code, only node/ uses a name only Node's types
declare, such as Buffer, process or import.meta.dirname; the globals of the WinterTC Minimum
Common Web Platform API stay open to every folder, as do import.meta.url and import.meta.resolve.

The code is TypeScript in `.ts` files, at the root too. tests/api/layout.api.spec.ts reads each of
them, counts a call of Node's require as an import, refuses every other module file Node runs, such
as `.mjs` or `.js`, checks these rules, the jobs of each folder and where its constants stand, and
fails on each break; every new top-level folder with code counts as a feature.

## Adding something

- A new feature is a new folder with an index.ts; add it to "include" in tsconfig.json.
- A file two features need moves to core/.
- A file holds one job and is named by it, `<job>.ts`. A part of a job sits beside it as
  `<job>.<kind>.ts`, such as `photo.schema.ts`; a file whose only importer is one other file
  beside it, not index.ts, is such a part. An option the caller switches on is `with.<option>.ts`.
- A file that only translates a library for a job is the part `<job>.<library>.ts`, such as
  `images.png.ts`; the job decides and imports no library.
- A folder holds at most 15 jobs; index.ts, issues.ts and limits.ts count as none, and all
  `with.<option>.ts` files as one.
- A folder's constants sit in its limits.ts: each module-level value, whatever its keyword, an
  enum too, made only of literals, undefined, NaN, Infinity, other constants and the pure
  built-ins the layout test lists, each with constant arguments: Math.max and every other member
  of Math but Math.random, Date.UTC, Object.freeze, String.raw, `new Date(...)`,
  `new Map([...])` and `new Set([...])`, and Number.MAX_SAFE_INTEGER and globalThis.undefined as
  they are. A binding the code changes after it is none: assigned again, a member written or
  deleted, or a method such as push or add called on it. A value a function of oriko, a library
  or Node makes stays in its file, and so does one of any other built-in, such as Date.now().
- A folder's issues sit in its issues.ts, each declared by a call of adx's code() that no
  function or class encloses, and no other file uses code(); callers import it as a namespace and
  call issue.name(). An issue two folders raise goes to core/issues.ts.

## Folder READMEs

Every top-level folder has a README.md that tells a person, in plain words, what the folder is for
and how it fits the rest. A folder with code has the sections Modules, Example and Connections.

pnpm readmes writes the facts: the file names under Modules and all of Connections, from the
imports. Never edit those by hand. Write the sentence after each file name, the intro and the
example; when pnpm readmes prints a gap, write that file's sentence from what the gap shows. A
connection that is no import, such as install.sh, stands in the intro. How the tool works and
which folders it leaves out: tools/readmes/README.md.

When a change alters what a folder does, update its README in the same commit, and run
pnpm readmes. A new top-level folder with code gets a README too.

## Checks

Run pnpm readmes, pnpm test, pnpm typecheck and pnpm run format:check before a commit.
