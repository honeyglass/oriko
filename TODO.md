# TODO

Open work on oriko, the CLI and its skill.
<!-- last item number: 35 -->

## Next

- #17

## Bugs

- [ ] #33 Place the patch issue of a profile at a key the profile does not hold under that profile, which caused it, not under `cv` (added 2026-12-01)
      'core/place.ts'
- [ ] #34 Remove the temp directories of the tests: workspace() makes an oriko-home-* and an oriko-cwd-* directory per test, and nothing removes them (12,827 in the user temp directory and 37,543 in /tmp on 2026-12-01); clean up in afterEach or afterAll, whichever fits how the tests are built; some tests leave cvs/ read-only, so the cleanup makes it writable first (added 2026-12-01)
      'tests/utils/cli.ts'

## Tools

- [ ] #28 Move the folder README tool of tools/readmes/ into @honeyglass/utils and use it in every repository under honeyglass/, all of which follow the layout of oriko and of lean-code's make-repo; enforce it locally, such as through lint-staged, and in CI once utils ships it; each repository passes its own settings, today 'OPTIONS' in 'tools/readmes/update.ts': the folders without a README ('skip') and the extra pages whose links it checks ('pages'); after #27 (added 2026-11-19)
      after:#27
      'tools/readmes/'

## Migration to adx

- [ ] #29 Give the stored CVs and profiles a "version" field through adx's stored kinds, as a step of its own after the migration onto adx, so the golden of tests/fixtures/behavior.json shows that one change alone; the files stay indented, since people edit them by hand (added 2026-11-23)
      Planned for later (the person, 2026-11-23): stored comes only when the format of the CV or the profile changes; the migration writes both as plain JSON files, as adx's proto/oriko does
- [ ] #30 Make --cv and --profile global input of every command, with global: false on init, as adx's global({ input, values }) allows; today each command puts the fields of core/options.ts into its own input (adx-gaps.md gap 12d, adx-workarounds.md W7) (added 2026-11-30)
      'core/options.ts', 'core/sources.ts'
- [ ] #31 Give "no profile" a code of its own, as NO_CV is for no CV, so 'oriko plan --profile acme' in a data directory without a profile names the step to store one instead of adx's NOT_IN_LIST with an empty list (adx-gaps.md gap 8d, adx-workarounds.md W8) (added 2026-11-30)
      'core/sources.ts'
- [ ] #32 Give SOURCE_TOO_LARGE a hint per limit, a file of over 10,000,000 bytes and a Word file that unpacks to over 5,000,000 bytes, by a code of its own per limit, since adx gives a code one fixed hint (decision 102, adx-workarounds.md W47) (added 2026-11-30)
      'read/issues.ts', 'read/limits.ts'

## Community

- [x] #17 Add a code of conduct and a contributing guide, like CODE_OF_CONDUCT.md and CONTRIBUTING.md of tstyche (https://github.com/tstyche/tstyche), which GitHub shows as tabs beside the README (added 2026-11-19, done 2026-11-19)
- [ ] #20 Add issue templates in .github/ISSUE_TEMPLATE/, such as a bug report and a feature request, so an issue opened before a feature, as CONTRIBUTING.md asks, has the facts a maintainer needs (added 2026-11-19)
- [ ] #21 Add a pull request template, .github/pull_request_template.md, whose sections match the checklist of CONTRIBUTING.md (added 2026-11-19)
- [ ] #22 Add SUPPORT.md: where to get help with oriko (added 2026-11-19)
- [ ] #23 Add ACCESSIBILITY.md: accessibility goals of oriko and its CVs, known barriers, and how to report one (added 2026-11-19)
- [ ] #24 Add .github/FUNDING.yml, which shows a sponsor button on the repository (added 2026-11-19)
- [ ] #25 Add discussion category forms in .github/DISCUSSION_TEMPLATE/, once GitHub Discussions is turned on for oriko (added 2026-11-19)
- [ ] #26 Add .github/VULNERABILITY_REPORT.yml, a form for private vulnerability reports beside SECURITY.md (added 2026-11-19)

## Skills

- [x] #27 Move adx-cli into its own repository and npm package @honeyglass/skills, as adx/cli, beside the later adx/mcp and adx/api (added 2026-11-19, done 2026-11-19)
      '.claude/skills/adx-cli/'

## README

- [ ] #15 Record a short video of a test run in the terminal, an agent building the terminal preview of a CV, and show it on the README page (added 2026-11-18)
- [x] #16 Show in the README, as an example of a very fast start, how to ask ChatGPT or Claude, which know your history, for a text about you (what you like, what you do, what you work on) and hand that text to the agent to build a CV from (added 2026-11-18, done 2026-11-19)
      'docs/good-to-know.md'

## Structure

- [x] #13 Cut the folders by feature instead of by layer, as the Fable plan of 2026-11-18 proposes: core/ holds only what several features share (errors, CV schema and check, page plan, files, data folder), the looks become classic/, terminal/ and pdf/, the commands move to cv/, profile/, edit/ and read/, cli/run.ts splits into the shell's files, baselines/ moves to tools/baselines/; bin/oriko.ts stays, behavior stays, tests green after every commit (added 2026-11-18, done 2026-11-18)
      'cli/run.ts', 'install.sh'
- [x] #14 Collect the issues of each folder in its own issues.ts, the way each Go package has its errors.go: every issue a function in camelCase, a code as an UPPER_CASE constant only where another file compares it, and callers import the file as a namespace, so every call reads issue.tooManyRedirects(); the shared Issue shape and rejected() stay in core/errors.ts (added 2026-11-18, done 2026-11-18)
- [ ] #35 Bring oriko in line with the new layout rule '~/.claude/rules/ecmascript/layout.md' (rewritten 2026-12-07 with oriko as its base): an `index.ts` per folder, imported as `#<folder>` through `"imports": { "#*": "./*/index.ts" }` in 'package.json', in place of the file imports across folders; check 'core/errors.ts' against "one `issues.ts` per folder". The restructuring may later be done by a skill that takes layout.md as its base, so wait for that skill or ask the person before moving files by hand. Order (the person, 2026-12-07): after the migration to the renamed adx and its follow-up work, together with adx TODO #37, and only where oriko still differs from layout.md; lean-code-next is already built this way (added 2026-12-07)
      Plan: '~/src/github.com/honeyglass/lean-code-next/plannings/architecture/layout-merge.md' section "Decided by the person"
      'package.json', 'core/errors.ts', 'tests/api/layout.api.spec.ts'

## CV score

- [ ] #1 Check the classic CV with Resume-Matcher after a build: run its ATS parse check on the PDF, add an export of a version to Resume-Matcher's resume format for its keyword score, and add a Score step to the skill that goes back to Draft at most three times, using only facts of the master CV (added 2026-11-16)
      'classic/docx.ts', '.claude/skills/oriko/SKILL.md'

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
- [x] #8 Add 'pnpm baselines:update' for the showcase examples, the references the tests compare against: a 'google.json' beside each Google PDF holds the sha256 of the .docx it came from; when the committed .docx changes, the command uploads it through the gws CLI, exports the PDF, renders the PNGs and writes the new hash, and a test fails while a hash does not match its .docx; no browser control, no '--engine' option for users (added 2026-11-17, done 2026-11-18)
      'package.json', 'examples/showcase', 'tests/api/pdf.api.spec.ts', 'tests/api/run.api.spec.ts'
- [ ] #9 Publish oriko on npm, where the name is still free (added 2026-11-17)
      'package.json'
- [ ] #10 Add an MCP server as a wrapper around the oriko CLI (added 2026-11-17)
- [ ] #11 Connect the LinkedIn API to read or write the LinkedIn profile (added 2026-11-17)
      'https://learn.microsoft.com/en-us/linkedin/dma/member-data-portability/member-data-portability-member/?view=li-dma-data-portability-2026-08'
- [ ] #12 Let others submit their own CV templates, independent of the classic and the terminal look (builds on #2): a template module that accepts a template in one fixed format, and a tool that analyzes a template a person already likes, deterministically and with an agent, and reports which of its parts oriko supports and which not; open question: what to do with a design part oriko cannot support (added 2026-11-18)
