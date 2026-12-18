# TODO

Open work on oriko, the CLI and its skill.
<!-- last item number: 44 -->

## Next

## Bugs

- [ ] #33 Place the patch issue of a profile at a key the profile does not hold under that profile, which caused it, not under `cv` (added 2026-12-01)
      'core/place.ts'
- [ ] #34 Remove the temp directories of the tests: workspace() makes an oriko-home-* and an oriko-cwd-* directory per test, and nothing removes them (12,827 in the user temp directory and 37,543 in /tmp on 2026-12-01); clean up in afterEach or afterAll, whichever fits how the tests are built; some tests leave cvs/ read-only, so the cleanup makes it writable first (added 2026-12-01)
      'tests/utils/cli.ts'

## Tools

- [ ] #28 Move the folder README tool of tools/readmes/ into @honeyglass/utils and use it in every repository under honeyglass/, all of which follow the layout of oriko and of lean-code's make-repo; enforce it locally, such as through lint-staged, and in CI once utils ships it; each repository passes its own settings, today 'OPTIONS' in 'tools/readmes/update.ts': the folders without a README ('skip') and the extra pages whose links it checks ('pages') (added 2026-11-19)
      'tools/readmes/'

## Migration to adx

- [ ] #29 Give the stored CVs and profiles a "version" field through adx's stored kinds, as a step of its own after the migration onto adx, so the golden of tests/fixtures/behavior.json shows that one change alone; the files stay indented, since people edit them by hand (added 2026-11-23)
      Planned for later (the person, 2026-11-23): stored comes only when the format of the CV or the profile changes; the migration writes both as plain JSON files, as adx's proto/oriko does
- [ ] #31 Give "no profile" a code of its own, as NO_CV is for no CV, so 'oriko plan --profile acme' in a data directory without a profile names the step to store one instead of adx's NOT_IN_LIST with an empty list (adx-gaps.md gap 8d, adx-workarounds.md W8) (added 2026-11-30)
      'core/sources.ts'
- [ ] #32 Give SOURCE_TOO_LARGE a hint per limit, notes that would grow past 10,000,000 bytes and a Word file that unpacks to over 5,000,000 bytes, by a code of its own per limit, since adx gives a code one fixed hint (decision 102, adx-workarounds.md W47) (added 2026-11-30)
      'read/issues.ts', 'read/limits.ts'
- [x] #36 Re-pin @honeyglass/adx from 2f403f4 to the commit that ends adx's layout move (adx A9, adx TODO #37), and update the adx paths in oriko's notes that the move made stale, such as src/core/failed.ts, now core/refused.failed.ts (the stale path in ~/.claude/lab/TODO.md, item #112, is the person's to change); a package of its own after adx A9 is pushed: a worker, one review round, the coordinator's checks, and the person's word before commit and push (added 2026-12-09, done 2026-12-09)
      Plan: '~/.claude/notes/honeyglass-layout/oriko-repin-plan.md'
      'package.json', 'pnpm-lock.yaml', 'adx-workarounds.md', 'adx-gaps.md'
- [x] #41 Say `NOT_A_DIRECTORY` where adx-workarounds.md (14 places) and adx-gaps.md:485 still say `NOT_A_FOLDER`, which adx renamed before 2f403f4; oriko's code, tests, docs and skill say `NOT_A_DIRECTORY` already (the person, 2026-12-09) (added 2026-12-09, done 2026-12-10)
      'adx-workarounds.md', 'adx-gaps.md'
- [ ] #42 Re-pin @honeyglass/adx to the commit that holds adx's follow-up packages (adx TODO #47 to #52), and give the root `assets` the file URL that adx #52 lets `root` take, `root('assets', new URL('../assets', import.meta.url), …)`, in place of the path core/home.ts makes from it by hand, which holds only on POSIX; a package of its own: a worker, one review round and the coordinator's checks (added 2026-12-10)
      'package.json', 'pnpm-lock.yaml', 'core/home.ts'
- [ ] #44 Make oriko work with the adx that the plan of 2026-12-17 builds (one answer of seven fields, `issues[].next`, `--cursor`, one `after`, a message on every issue, no `check` field, the nested effect, the smaller changes of the author API): re-pin @honeyglass/adx to the commit that ends the plan and bring oriko's commands, tests and notes to it; the plan's index says what each stage breaks for a tool; after that plan is built (the person, 2026-12-18) (added 2026-12-18)
      '~/.claude/notes/adx-mcp-code-mode/2026-12-17-plan-index.md', 'package.json', 'pnpm-lock.yaml'

## Community

- [ ] #20 Add issue templates in .github/ISSUE_TEMPLATE/, such as a bug report and a feature request, so an issue opened before a feature, as CONTRIBUTING.md asks, has the facts a maintainer needs (added 2026-11-19)
- [ ] #21 Add a pull request template, .github/pull_request_template.md, whose sections match the checklist of CONTRIBUTING.md (added 2026-11-19)
- [ ] #22 Add SUPPORT.md: where to get help with oriko (added 2026-11-19)
- [ ] #23 Add ACCESSIBILITY.md: accessibility goals of oriko and its CVs, known barriers, and how to report one (added 2026-11-19)
- [ ] #24 Add .github/FUNDING.yml, which shows a sponsor button on the repository (added 2026-11-19)
- [ ] #25 Add discussion category forms in .github/DISCUSSION_TEMPLATE/, once GitHub Discussions is turned on for oriko (added 2026-11-19)

## Skills

## README

- [ ] #15 Record a short video of a test run in the terminal, an agent building the terminal preview of a CV, and show it on the README page (added 2026-11-18)

## Structure

- [x] #37 Port to oriko's layout test the fixes adx made to its copy of the test in its layout move (adx d0d7d8a): the export check knows only some declaration forms, so a class expression, an extends clause that is no name, a function declaration or a static member that hands out a library value, and a namespace pass; it decides "library" by '/node_modules/' in the path and by the isExternalLibraryImport flag instead of by the real path, so a linked library counts as own code; and it reads TypeScript's own lib as the library "typescript", so `export class X extends Error` would be refused; no case in oriko's code today; a package of its own: a worker, one review round, the coordinator's checks, and the person's word before commit and push (the person, 2026-12-09); with it, the test refuses what adx's refuses since adx #50: `typeof` of a library value as an alias, the fixed values PURE gains, a `code(...)` outside the issues.ts of its folder, and a global only Node's types declare outside the adapter, which comes with #38 (added 2026-12-09, done 2026-12-10)
      'tests/api/layout.api.spec.ts'

- [x] #38 Give oriko the adapter folder node/ that layout.md asks for, and move the Node globals into it: 18 places in 8 files of classic/, core/, pdf/ and read/ use `Buffer`, `process.platform` or `import.meta.dirname` with no import; a byte job the web platform does as well, with `Uint8Array` and `TextEncoder`, needs no adapter; pngjs and jszip expect a `Buffer` (the person, 2026-12-09) (added 2026-12-09, done 2026-12-10)
      'classic/images.png.ts', 'core/home.ts', 'core/issues.ts', 'pdf/convert.ts', 'read/'

- [x] #39 Split core/zip.ts into core/zip.jszip.ts, which brings jszip in, translates and decides nothing, and core/zip.ts, which decides how a .docx is made stable; today the one file does both, against layout.md "Boundaries" (the person, 2026-12-09) (added 2026-12-09, done 2026-12-10)
      'core/zip.ts'

- [x] #40 Bring every file header of oriko under 20 lines, as '~/.claude/rules/progressive-comments.md' asks: core/limits.ts, classic/render.ts, core/load.ts, core/issues.ts and core/home.ts have 20 or more; comments only (the person, 2026-12-09) (added 2026-12-09, done 2026-12-10)
      'core/limits.ts', 'classic/render.ts', 'core/load.ts', 'core/issues.ts', 'core/home.ts'

- [ ] #43 Read every valid PNG again: fast-png 8.0.0, which reads a PNG since #38, refuses an interlaced PNG of 1, 2 or 4 bits per sample, gray or palette (22 files of PngSuite, "Unsupported filter: 192"), which pngjs read, and `photo set` and render then answer PHOTO_UNREADABLE with the message "neither a PNG nor a JPEG picture", which is wrong for such a file; report the defect to fast-png's maintainers (the person's step, since it goes outside) and take the version that fixes it, and give such a file a true message until then (added 2026-12-10)
      'classic/images.fastpng.ts', 'classic/issues.ts', 'package.json'

## CV score

- [ ] #1 Check the classic CV with Resume-Matcher after a build: run its ATS parse check on the PDF, add an export of a version to Resume-Matcher's resume format for its keyword score, and add a Score step to the skill that goes back to Draft at most three times, using only facts of the master CV (added 2026-11-16)
      'classic/render.ts', '.claude/skills/oriko/SKILL.md'

## Roadmap

- [ ] #2 Add more CV templates besides the classic and the terminal style (added 2026-11-17)
- [ ] #3 Make the skill work in Codex (added 2026-11-17)
      '.claude/skills/oriko/SKILL.md'
- [ ] #4 Make the skill work in Gemini CLI (added 2026-11-17)
      '.claude/skills/oriko/SKILL.md'
- [ ] #5 Write a cover letter per job posting from the facts of the master CV (added 2026-11-17)
- [ ] #6 Add a one-line installer for Windows, like install.sh for macOS and Linux (added 2026-11-17)
      'install.sh'
- [ ] #7 Create a CV from a LinkedIn export or a JSON Resume file (added 2026-11-17)
- [ ] #9 Publish oriko on npm, where the name is still free (added 2026-11-17)
      'package.json'
- [ ] #10 Add an MCP server as a wrapper around the oriko CLI (added 2026-11-17)
- [ ] #11 Connect the LinkedIn API to read or write the LinkedIn profile (added 2026-11-17)
      'https://learn.microsoft.com/en-us/linkedin/dma/member-data-portability/member-data-portability-member/?view=li-dma-data-portability-2026-08'
- [ ] #12 Let others submit their own CV templates, independent of the classic and the terminal look (builds on #2): a template module that accepts a template in one fixed format, and a tool that analyzes a template a person already likes, deterministically and with an agent, and reports which of its parts oriko supports and which not; open question: what to do with a design part oriko cannot support (added 2026-11-18)
