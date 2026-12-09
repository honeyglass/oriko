# tests/

The checks that prove oriko still does what it promises, run with `pnpm test`.

- **api/** tests what a caller sees: the commands, their answers and the files they write. Most
  tests live here, and so do the type tests, which check what the code of a command may say to
  adx and what TypeScript refuses.
- **internals/** tests an inner part no command shows exactly: how many lines a text takes.
- **e2e/** runs the installer in empty home directories, as a new user would.
- **fixtures/** and **utils/** hold the reference CV and the helpers the tests share.

Some tests compare new builds with the showcase files in `examples/`, so a change to a style shows
up here first. The golden starts the program `bin/oriko.ts` itself, as a person or an agent does;
every other test calls the tool in its own process, through the test kit of adx.

## Modules

- `api/`: the spec files, named `*.api.spec.ts`, and the type tests, named `*.api.tst.ts`, which
  [TSTyche](https://tstyche.org) runs against oriko's real modules. Each case is an
  `expect(...).type` assertion, such as `.not.toBeCallableWith(...)`, and a refused call stands
  beside a valid form of the same call, so it cannot pass for an unrelated reason. The ones to know
  first:
  - `layout.api.spec.ts`: fails when the code breaks a rule of the layout that
    [CLAUDE.md](../CLAUDE.md) sets, such as an import past a door or a constant outside
    `limits.ts`.
  - `run.api.spec.ts`: runs the commands, and checks that each example builds the showcase .docx
    byte for byte.
  - `behavior.api.spec.ts`: starts `bin/oriko.ts` for every call in `utils/behavior.ts`, in a
    home with the reference CV and in an empty one, and checks stdout, stderr, the exit code and
    every file and directory each call writes against `fixtures/behavior.json`.
  - `conformance.api.spec.ts`: runs the checks of adx's test kit on the tool and on the program
    `bin/oriko.ts`, such as a value outside a list, an option given without a value, or a skill
    file without its frontmatter. The tool runs in the repository's root, where the example of
    `read` finds its file; the program finds it in the seed of `here`, and takes about 80 s.
  - `convert.api.spec.ts`: checks that the PDF through LibreOffice shows the lines of the Google
    PDF; it is skipped without LibreOffice.
  - `stale.api.spec.ts`: fails when a showcase .docx no longer matches the sha256 in its
    `google.json`.
  - `contract.api.tst.ts`, `read.sources.api.tst.ts`, `classic.render.api.tst.ts`,
    `classic.render.types.api.tst.ts` and `terminal.render.types.api.tst.ts`: the paths of a
    refusal, --page, replace, the steps of a hint and an after, the public remote `web` that sends
    nothing, the two engines of the classic .docx, and the parts of each .docx, which hold only
    fields docx knows.
- `internals/`: checks that line estimate against measured widths.
- `e2e/`: `install.e2e.sh` runs `install.sh` in empty home directories; `pnpm test` leaves it out.
- `fixtures/`: `cv.json`, the reference CV most tests start from, and `behavior.json`, the
  recorded answers of the program.
- `utils/`: helpers that run oriko in a temporary data directory, build test documents, read the
  lines of a PDF and name the fields of a part docx does not know; adx's test kit stands in for
  LibreOffice.

A test that checks one source file takes its name: `convert.api.spec.ts` checks `pdf/convert.ts`,
and `measure.internals.spec.ts` checks `core/measure.ts`. Where two sources share a name, the folder
comes first, as in `classic.render.api.spec.ts`. A test of the whole program or the repository is
named after what it checks, such as `behavior`, `conformance`, `layout` or `contract`, which
checks oriko's commands against the types of adx.

## Example

```sh
pnpm test                                  # api, internals and types, fails below 95 % coverage
pnpm exec tstyche                          # the type tests alone
node --test tests/api/layout.api.spec.ts   # one spec file
sh tests/e2e/install.e2e.sh                # the installer test
pnpm behavior:update                       # records fixtures/behavior.json again
```

After a change that alters an answer on purpose, `behavior.api.spec.ts` fails with one test per
call that changed, each showing the fields that differ; that list is what to approve. Then record
the golden again and read its diff with `git diff -w`, which hides the changes of indentation
alone. A change of the answer's shape for every call is best a commit of its own.

> [!WARNING]
> The golden sees no answer at a terminal, since the calls run without one, no PDF through
> LibreOffice, no download from the network, and no crash with exit code 2. Other tests cover the
> first three: `oriko.next.api.spec.ts`, `convert.api.spec.ts` and the tests of `read` in
> `run.api.spec.ts`, which answer a download from a mock of adx's test kit.

After a change to a style, `run.api.spec.ts` fails until the showcase .docx files are built
again, and `stale.api.spec.ts` until their PDFs are renewed as [Baselines](../docs/baselines.md)
shows.

## Connections

- **Uses:** [core/](../core/README.md), [cli/](../cli/README.md), [cv/](../cv/README.md),
  [profile/](../profile/README.md), [classic/](../classic/README.md),
  [terminal/](../terminal/README.md), [pdf/](../pdf/README.md), [read/](../read/README.md),
  [edit/](../edit/README.md) and [tools/](../tools/README.md), the code under test;
  [examples/](../examples/README.md) for the showcase files to compare with.
- **Used by:** `pnpm test` and the `checks` job of `.github/workflows/ci.yml`; its `install` job
  runs `tests/e2e/install.e2e.sh`.

---

[← Back to the README](../README.md)
