# What adx lacks, grouped by gap

A review sheet for the log `adx-workarounds.md` (W1 to W89) after the last package. One section
per gap. The capability and the API form name no tool; "Falls away" says what oriko drops once
the gap is closed. "Probe" names a second tool that would need the same; a gap that only oriko
needs stays oriko's own code and says so.

adx removed its file of decisions, since every decision is built. Decision N means decision N of
https://github.com/honeyglass/adx/blob/aac7352/design/decisions.md, its last version.

Counts: 89 entries, 15 gaps. By kind: 63 losses, 19 workarounds, 7 kept own code. W61 to W66 were
logged when oriko took decision 92 (gaps 1 and 15), W67 when it took decisions 98 and 101, W68
and W69 when it took decision 100, W70 when it took decisions 93 and 97, W71 and W72 when it
took decision 94, W73 to W75 when it took the roots of decision 96, W76 to W84 when it took
decisions 99 and 102, and W85 to W89 when it took decisions 105 and 106, after the gaps were
decided.

## Where this stands

Every gap is decided (2026-11-28). Gaps 1 and 15 are built, as decision 92 in adx 20bf3d9, and
oriko runs on it: `targetIssue`, `isListed` and `TARGET_NOT_A_FILE` are gone, the log closes W6,
W16 to W18, W25, W34, W38, W50 and W59, and W61 to W66 log what decision 92 made stricter or left
open. Decisions 98 and 101 are built in adx 0103ea0, and oriko runs on it: the tool called alone
takes `--home`, `profileOfCvChoices` and the thrown `Refused` of `core/sources.ts` are gone, and the
log closes W9, W13, W26, W36, W42 and W55. Of gap 8, W5, W40 and W51 stay as taken losses (8e) and
W8 waits for oriko's own code for no profile (8d); of gap 12, W7 closed when oriko moved to global
input on adx afce499 (2026-12-09, 103). The follow-up of 98 and decision 100 are built in adx
390fe26, and oriko runs on it with no code of its own dropped, since oriko quoted no command and
declares no remote: the log closes W56 and W67; W68 logs U+2800, which stays as itself, and W69 a
combining mark and a number other than a decimal digit, which went as bytes; W10 waits for 105,
which builds the program part of 100. Decisions 93 and 97 and variant B of 100 are built in adx
b2894e5, and oriko runs on it: each root says what it holds, every file names its field `at` and
its word `as`, a list that no field asks for reads at the data folder (`atHome` of
`core/load.ts`), and `NO_CV` stands at the root. The log closes W2, W3, W4, W12, W22, W27, W28,
W33, W37, W43, W44, W53, W58, W60 and W69; of gap 4 W15 waits for decision 94, and W27, W43, W44
and W60 keep kind ask as a taken loss, since 94 keeps a system error at a stored file
`SYSTEM_REFUSED`. "Falls away" of gap 2 does not hold for the `$try` in the two lists: decision
93 says a list that goes on takes the refusal of one read itself, so it stays. W68 stays as a
taken limit. W70, where the CV only a profile names stands, is closed by the coordinator's
variant (b): at `profile`, the field that named it. Every gap is built, as the paragraphs below
say. What adx gets stood in adx, https://github.com/honeyglass/adx/blob/aac7352/design/decisions.md,
decisions 92 to 106: that file was the one source for the API. adx built them (cdb7588), after the measurements its todo item named. This file keeps what belongs to oriko: the gaps, the entries behind them and what oriko
drops.

Decisions 94 and 104, and the parts of 96 for a path field, are built in adx 9de3e5c, and oriko
runs on it: `--out` answers `PATH_REFUSED` at `out`, kind fix, and takes an absolute path inside
the working directory, `seed` names its root, and oriko's own `PATH_REFUSED`, which adx now owns,
is `SOURCE_REFUSED` (the person's name). The log closes W14 and W15, and logs W71 and W72. The
rest of 96 is built in adx 91224dc, and oriko runs on it: `photo set --file` reads through the
roots `here`, the working directory, and `files`, below `~`, both only reading, and the icons and
the placeholder photo come through the root `assets` at the folder the package ships. The log
closes W11 for the icons and the placeholder, W19, W20, W21, W23, W24 and W39, and logs W73 (a
picture that is a link), W74 (the fonts, still a path for LibreOffice) and W75 (a missing folder
of `--files` refuses every command). adx 7675650 sorts a refusal of a file the package ships as
kind bug, the install is broken, and oriko runs on it. The file part of `read` waits for 99
(W45, W46, W49, W57, W72), since one field takes a path or an address.

Decisions 99 and 102 are built in adx 369879b, and oriko runs on it: a source of `read` that is
an address is read through the public remote `web`, and the test kit fakes the download by the
whole address. `read/web.ts`, `read/address.ts`, `NODE_WEB`, `core/issues.data.ts`,
`read/issues.data.ts`, `core/errors.ts`, `raised`, `turnedEach` and `issueAt` are gone, and so
are seven codes of `read`; the pure code raises issues of adx, which `atField` places. The log
closes W41 and W48, and logs W76 to W84, what adx's read of an address and `issueAnswer` answer
otherwise than oriko's code did. A source that is a file stayed on `readBounded`, in
`read/files.ts`, with its four codes, until adx dc9509d built a field that takes a path or an
address (adx `TODO.md` #27); oriko runs on it, `read` reads both through `inFile` with `remote`,
and the log closes W45, W46, W49, W54 and W72, and the read part of W71. W57 is closed without
#27: the probe of the program finds the posting of the example in the seed of `here` (gap 13).

oriko runs on adx c372ad0 since: adx refuses an answer in an encoding it does not read,
`REMOTE_REFUSED`, where it read the bytes as they came, and every request names the tool,
`user-agent: oriko/0.1.0`. Both were parts of W79, which says what stays a loss. The version of
a tool must be a token of RFC 9110 there; `0.1.0` is one.

Decisions 105 and 106 are built in adx aa213bc, and oriko runs on it: LibreOffice is the program
`soffice` of `pdf/convert.ts`, listed in `tool({ programs })`, and `toPdf` runs it with
`soffice.run`, its profile in the folder of the run and the fonts linked in through
`assets.dir('fonts')`. A test stands in with `fake(soffice, …)`. The log closes W10 and W74, and
logs W85 to W89, what adx's run answers otherwise than oriko's code did. oriko runs on adx 81379b8
since, which adds round 6d of decision 99 and changes no code of oriko.

How to read the rest of this file:

- Sections 1 to 15: the lines "Entries", "Capability", "Probe" and "Falls away" hold. The lines
  "API form" are the first proposals; several did not hold, and the decisions override all of them.
- "Decided with the person": the log of the decisions in the order they were made. A later entry
  changes an earlier one, as "Gap 7 after the reviews" changes gaps 7b, 7d and 7e. The final
  state of each is the decision in adx.

| Gap | Decision in adx | What happens                                               |
| --- | --------------- | ---------------------------------------------------------- |
| 1   | 92              | inside adx: no link is followed at the target of a write   |
| 2   | 93              | every file names its field `at` and its name `as`          |
| 3   | 95              | adx stays; six of oriko's renamed codes go with 96 and 99  |
| 4   | 93, 94          | the field as in 93; the new code `PATH_REFUSED`            |
| 5   | 96, 99          | a root that only reads; a remote for the open web          |
| 6   | 96              | a root at a fixed path that only reads, for the package    |
| 7   | 100, 105, 106   | a declared program, its run and its fake                   |
| 8   | 101             | inside adx for 8a and 8b; a promise for 8c; 8d in oriko    |
| 9   | 102             | adx stays; `DOWNLOAD_FAILED` went with 99                  |
| 10  | 102             | adx exports `issueAnswer` and `atField`                    |
| 11  | 103             | adx stays; the question of stdin is adx `TODO.md` #19      |
| 12  | 97, 98, 103     | `does`, `.at(root)`, the option on the tool called alone   |
| 13  | 104             | `seed` names its roots                                     |
| 14  | 100             | inside adx: a command shows only characters that show      |
| 15  | 92              | inside adx: `root.list()` passes nothing over in silence   |

What oriko does when adx has a decision built: take the new adx, drop what "Falls away" names
for the gap and the entries of `adx-workarounds.md` behind it, and compare with the golden calls.
What only oriko changes, with no change of adx: a code for "no profile" as `NO_CV` is (8d), and
the example of `read` from the seed (13b); `cv` and `profile` became global input on adx afce499
(2026-12-09, 12d).

## 1. A write follows a link at its target

- Entries: W18, W25, W34, W38, W50 (workarounds), W16, W17, W61, W64, W66 (losses).
- Capability: a write never changes another file than the one its answer names. Before decision
  92 a link at the target that led to a file inside the root was written through, against the
  guide.
- API form: no new API. `files.write(file, bytes)` replaces a link at its target, a dangling
  one too, and the answer holds the real place: `{ file, real, bytes, replaces }`.
- Probe: passes. A notes tool that stores `notes/NAME.md` has the same hole: a link there
  lets one call replace any other stored file.
- Falls away: `targetIssue` and `isListed` of `core/home.ts`, the code `TARGET_NOT_A_FILE`,
  and its call in five commands.

## 2. A refusal of a stored file stands at no field, and ends the call

- Entries: W2, W12, W22, W28, W53, W70 (losses), W33, W37 (workarounds).
- Capability: a tool can place the refusal of a file read through a root at the field of the
  call that named it, and can take it as a value where a list must go on.
- API form: `file.text(limit, { at: 'field' })` for the place, and
  `const { data, error } = await file.read(limit)` beside the form that throws.
- Probe: passes. A bookmark manager that lists its collections needs both: the issue at
  `--collection`, and a list that shows one broken file and goes on.
- Falls away: the `$try(..., { expected: isRefused })` around each read in the two lists; five
  losses end (`STORED_INVALID` without a path).
  The `$try` stays, since decision 93 lets the tool take the refusal of one read and read the next
  (coordinator, 2026-11-29); the losses end as listed, six with W70.

## 3. A tool cannot raise a code adx owns

- Entries: W1 (workaround), W20, W21, W31, W46, W54, W72 (losses).
  With 96 in adx 91224dc `NO_PICTURE`, `PICTURE_NOT_A_FILE` and `PICTURE_TOO_LARGE` are gone,
  since adx reads the picture of `photo set`; W20 and W21 end. The codes of `read` wait for 99.
  With 99 in adx 369879b adx reads an address of `read`: `ADDRESS_NOT_ALLOWED`,
  `PRIVATE_ADDRESS`, `DOWNLOAD_FAILED`, `SITE_BUSY`, `TOO_MANY_REDIRECTS`,
  `ENCODING_NOT_ALLOWED` and `HTTP_STATUS` are gone. `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE`,
  `SOURCE_TOO_LARGE` and `SOURCE_REFUSED` stayed for a file, and `NOTHING_TO_READ`, until adx
  `TODO.md` #27 in adx dc9509d: adx reads the file too, the first two and `SOURCE_REFUSED` are
  gone, and W46, W54 and W72 end, with the read part of W71 (gap 4); `SOURCE_TOO_LARGE` stays for
  the two limits adx does not check, and `NOTHING_TO_READ`. W1 (only
  `check()` raises `SCHEMA`) and W31 (`NOTHING_TO_STORE` at no field) stay open as taken losses of
  decision 95. W76 to W80 log what adx's codes say otherwise.
- Capability: a tool can raise one of adx's codes for a check only its own code can run, at a
  path and with a message of its own.
- API form: adx exports its codes, `codes.NOT_A_FILE.at('field', message)`, and
  `schemaIssue(path, message, { as: Shape })` for a check across parts of the input.
- Probe: passes. An image converter that reads a file itself answers "no file", "too large",
  "not a file" too, and today needs three codes of its own for what adx already names.
- Falls away: the renamed codes (`NO_PICTURE`, `PICTURE_NOT_A_FILE`, `PICTURE_TOO_LARGE`,
  `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE`, `SOURCE_TOO_LARGE`, `ADDRESS_NOT_ALLOWED`,
  `DOWNLOAD_FAILED`, `SITE_BUSY`, `NOTHING_TO_READ`, `NOTHING_TO_STORE`), the tables that turn
  them, and the `check(z.never(message), ...)` that re-raises `SCHEMA`. Most of it falls away
  anyway once gap 5 is closed.

## 4. A system error is always "ask the person", at no field

- Entries: W15, W27, W43, W44, W60, W71 (losses).
- Capability: a system error on a path the input names stands at that field, and its kind
  follows who can solve it.
- API form: no new API. adx sorts the error: a missing right or a missing folder is kind fix
  at the field, a full disk or an I/O error stays kind ask.
- Probe: passes. Every tool that writes where the caller says meets a folder without rights.
- Falls away: nothing in code; five losses end.
  With decision 93 W27, W43, W44 and W60 end in their place, at the field or the root, and their
  kind ask stays a taken loss, since 94 keeps a system error at a stored file `SYSTEM_REFUSED`;
  W15 ends with 94 (adx 9de3e5c): `--out` of a folder without rights is `PATH_REFUSED` at `out`,
  kind fix. W71 logs that the list of 94 is narrower than oriko's own.

## 5. A file or an address the person names lies outside every root

- Entries: W19, W45, W48 (kept own code), W24 (workaround), W14, W73, W76, W77, W78, W79, W80,
  W84 (losses).
- Capability: a tool can read a file anywhere on the disk and load from an https address, both
  named by the call, under checks adx owns; and a handler knows the working directory.
- API form: `z.file({ anywhere: true, limit })` for a path field, `remote.named({ limit,
  redirects, seconds })` for an address field, `ctx.cwd`, and a path field that takes an
  absolute path whose real place lies inside its root.
- Probe: passes. A read-later tool takes a file or an address the same way and has to write
  the same download checks.
- Falls away: `readBounded` of `core/files.ts`, the read in `classic/images.ts`,
  `read/sources.ts`, `read/web.ts` and `read/address.ts`; a dry run then provably sends nothing.
  With 96 in adx 9de3e5c W14 ends: `--out` takes an absolute path inside the working directory.
  With adx 91224dc `photo set --file` is `inFile([here, files], { as: 'photo' })`: a relative
  path counts from the working directory, an absolute one lies there or below `~`; the read in
  `classic/images.ts` falls away, and W19 and W24 end. W73 logs that a link to a picture is no
  file. The file part of `read` waits for 99, since one field takes a path or an address (the
  coordinator, variant B); `readBounded` stays for it.
  With 99 in adx 369879b `read` reads an address through the remote `web`: `read/web.ts`,
  `read/address.ts` and the download half of `read/sources.ts` fall away, and W48 ends. A dry
  run of `read` with an address sends the one GET of the page, as the real run does, through
  adx, which the kit counts. A file stayed on `readBounded`, in `read/files.ts`, until adx
  `TODO.md` #27 in adx dc9509d gave one field a path or an address: `read` reads its files from
  the working directory or below `~` or `--files`, and W45 ends, with W54 and the read part of
  W71; W76 to W80 log what adx's read of an address answers otherwise.

## 6. The files a package ships lie in no root

- Entries: W11, W39 (kept own code), both closed.
- Capability: a tool can read the files it ships through adx.
- API form: `root.shipped('assets', import.meta.dirname)`, read-only.
- Probe: passes. A scaffolding tool reads its templates this way.
- Falls away: the `node:fs` reads of `assets/` in `classic/render.ts` and `cv/init.ts`.
  Closed by 96 in adx 91224dc, a root at a fixed absolute path that only reads, as the person
  decided (2026-11-29): `root('assets', join(import.meta.dirname, '..', 'assets'), { does,
  readOnly: true })`. Both reads fall away; the fonts stay a path for LibreOffice (gap 7, W74).
  Since adx 7675650 a refusal of a file the package ships is kind bug, the install is broken.

## 7. A tool cannot declare a program it runs

- Entries: W10, W74 (kept own code), W85, W86, W87, W88, W89 (losses).
- Capability: a tool can run a program of the system that it declared, and the test kit can
  stand in for it.
- API form: `program('name', { places: [...] })`, with `fakes.programs` in the test kit.
- Probe: passes. A tool that calls `git` or `ffmpeg` needs the same.
- Falls away: the lookup of LibreOffice in `pdf/convert.ts` and the `t.mock.method` in its test,
  and the message of `CONVERSION_FAILED` that `causeText` builds, since adx builds it (100). The
  part of 100 for a server and for a named command is built (adx 390fe26).
- Built: decisions 105 and 106 in adx aa213bc. All of "Falls away" fell away, and with it the
  temporary folder, the time limit and the fonts as a path; W10 and W74 are closed. What adx's
  run answers otherwise: its messages for a missing program (W85; the install commands moved to
  the hint of `NOT_INSTALLED`) and a failed run (W86), one list of places without Windows (W87),
  a temp folder of unreserved characters only (W88), and no variable of the person for
  LibreOffice (W89).

## 8. Sources: what a list can answer, and what a step carries

- Entries: W5, W8, W9, W13, W26, W40, W51 (losses), W36, W42 (workarounds).
- Capability: a source can list apart from checking, can refuse with issues, can name a step
  for an empty list; a step checks the values it carries as one call; and the list command of
  an issue is filled only for an issue at the field itself.
- API form: `source({ list, accepts, empty: () => step })`, a source may return
  `refuse(...issues)`, and `.carry()` runs the target's checks on the carried values together.
- Probe: passes. A deploy tool with `--region` and `--zone` has the same dependent pair.
- Falls away: `profileOfCvChoices` and the thrown `Refused` in `core/sources.ts`; the losses W9,
  W13 and W26 end. W5, W40 and W51 stay as taken losses (8e), and W8 waits for oriko's own code
  for no profile (8d).

## 9. A code has one fixed hint

- Entries: W29, W47 (workarounds), W82 (loss).
- Capability: an issue can carry a hint built from its own values.
- API form: `code.at(path, message, { hint })`.
- Probe: passes. "Use an index from 0 to 4" is a hint any tool with a list needs.
- Falls away: nothing. Decision 102 keeps adx as it is, one code with one hint, so the values
  stay in the messages and W29, W47 and W82 stay open as taken.
  With 99 in adx 369879b `DOWNLOAD_FAILED` is gone, not split: adx raises `NETWORK_FAILED`
  itself. W82 logs the one hint `layout` holds since `issueAnswer` fills it.

## 10. An issue cannot be read back as data

- Entries: W41 (workaround), W83 (loss).
- Capability: a tool can read the code, path, message and hint of an issue it made, and place
  the issue below a field later.
- API form: `issue.data()` answers `{ code, path, message, hint }`, and `issue.below('field')`.
- Probe: passes. A linter built on adx reports findings inside a successful answer.
- Falls away: `core/issues.data.ts`, `read/issues.data.ts`, `core/errors.ts`, and `raised`,
  `turnedEach` and `issueAt` of `core/issues.ts`.
  Closed by 102 in adx 369879b: all six are gone, and W41 ends. `schemaIssues` stays, since only
  `check()` raises `SCHEMA` (W1), and `placedEach`, which keeps a list of issues a list of at
  least one.

## 11. Input: none against empty, stdin nobody reads, `--replace`, the limit, key order

- Entries: W30, W52, W32 (losses), W35 (workaround).
- Capability: a handler can tell no input from an empty one; text on stdin that no option
  reads is refused; `--replace` is taken by every call of a command that can write.
- API form: `ctx.given` (the fields the call set), a refusal `STDIN_UNREAD`, and `--replace`
  bound to the command, not to the staged plan.
- Probe: passes for these three. A config tool with a patch command needs each.
- Probe fails for two: an input limit below adx's own (W35) and the key order of the call
  (W32) are needs only oriko has. `oversized` stays oriko's own code, and the key order stays a
  logged loss.
- Falls away: the `NOTHING_TO_STORE` check.

## 12. Roots: no place, no text, no option on the bare tool

- Entries: W3, W4, W58, W67, W75 (losses), W7, W55 (workarounds).
- Capability: a root has a text and can show its place; an issue can stand at a root; the tool
  called alone, a group alone and the schema take the option of a root; one command can take a
  global field without its source.
- API form: `root('name', from, { does })`, `root.place`, `code.atRoot(root, message)`, and
  `globals({ field: { source, except: [command] } })`.
- Probe: passes. Any tool with a data folder wants "no item in FOLDER" and one switch that
  moves the folder for every call.
- Falls away: the per-command `cv` and `profile` of `core/options.ts`, and the doc note on
  `ORIKO_HOME` for `oriko` alone. A group alone, `schema` and `--version` keep refusing `--home`
  (98), since they answer the same in every folder; a step to `oriko` alone keeps the moved folder,
  which ends W67.

## 13. The test kit gives a probe no file outside the roots

- Entries: W23, W49 (workarounds), W57, W81 (losses).
- Capability: the samples of the test kit can place files in the working directory of each
  probe, for the tool and for the program.
- API form: `conformance(t, target, { seed, work: 'tests/work' })`.
- Probe: passes. Any tool with a path field has an example that needs a file.
- Falls away: the two examples that name a file of the package relative to its root; the
  program is checked by the kit again (it is, since W57 closed).
  104 is built in adx 9de3e5c and oriko takes it: `seed: { home, here }`. The example of
  `photo set` names `me.png` from the seed of `here`, and W23 ends. The example of `read` and the
  probes of the program wait with the file part of `read` for 99 (W49, W57).
  On adx 369879b nothing changes for them: the file of `read` stays on oriko's own code, so its
  example names a file of the package, and 13 of the 15 probes of the program pass (measured);
  W49 waited for adx `TODO.md` #27, and ends with adx dc9509d, where `read` takes the posting of
  its example from the seed of `here`. On adx 81379b8 the test copies that posting into the seed
  of `here`, the working directory the kit starts the program in, so all 15 probes of the program
  pass (measured, 80 to 100 s) and W57 ends without #27. W81 logs that the kit refuses a fake of
  a public remote for a program it starts, so the probe of the program counts no send of a dry
  run, which no adx `TODO.md` item covers.

## 14. A named command shows an invisible character raw

- Entries: W56, W68, W69 (losses).
- Capability: a command adx names writes a character that does not show as itself in an
  escaped form a shell reads back.
- API form: no new API. The quoting writes `$'...'` with the bytes for such a value, the folder
  of a root included.
- Probe: passes. Every tool whose answers name commands with values from the call.
- Falls away: nothing in code; W56 ends. The bytes run as one argument today, so this is
  what a reader sees, not what runs. W68 stays: U+2800 shows blank and stands as itself (100).
  W69 ends with variant B of 100 (adx 5d5251d): a combining mark and a number other than a
  decimal digit show, and stand as themselves.

## 15. A list passes over what is no regular file

- Entries: W6, W59, W62, W63, W65 (losses).
- Capability: a list of a root names a link whose target is a regular file inside the root,
  and refuses a folder of the root that is no folder instead of counting it as empty.
- API form: `root.list(folder, suffix, { links: 'inside' })`, and a refusal at the root for a
  folder that is a file.
- Probe: passes for the refusal: any tool with a data folder reads a broken folder as "empty"
  today and points the caller at creating what is already there. The links are a weaker case:
  a dotfiles tool wants them, most tools do not, so that part may stay off by default.
- Falls away: nothing in code; two losses end.

## Two golden calls kept as proposals (D6)

- A photo stored a second time with `--replace`: no golden call covers it.
- `ALREADY_EXISTS` of the command that stores a profile, for other content without `--replace`.

## Decided with the person (2026-11-28)

Rules for every gap: no rule of adx is weakened, names adx already has come first, and what a
tool must do is enforced by adx, not left to the author (`~/.claude/rules/no-assumptions.md`).

- Gap 1: adx follows no link at the target of a write. Inside adx only, no API changes.
- Gaps 2 and 4, the field: a file a handler makes names the field of the call it belongs to,
  and what the file is, both required, once, where the file is made:
  `home.file(rel, { at: 'cv', as: 'CV' })`. One rule for `inFile`, `outFile` and `root.file()`:
  every file has a field and a name; adx takes from the declaration what it knows (the field of
  a path field), and the author states the rest. Every refusal of that file stands there: a broken content, a system error, a file that exists. A path field
  knows its field already. The list that goes on past a broken file needs nothing from adx:
  `$try` with `Refused` is plain code.
- Gap 4, the kind: adx tells by a fixed list of POSIX errors who can solve a system error. On
  a path the caller chose, a missing right, a missing folder or a read-only place is the new
  code `PATH_REFUSED`, kind fix; anything else, and every error on a stored file, stays
  `SYSTEM_REFUSED`, kind ask. The name `PATH_REFUSED` is agreed.
- Gap 3: adx does not hand out its codes. The gap follows from gap 5: adx reads the file, so
  adx raises its own code. A file field names what the file is (`as`), required, so the
  message says it.
- Gap 5, the file: a root that only reads, declared with `envDir` and a place of its own, and
  `inFile`; a path field takes an absolute path that lies inside its root. The download of an
  address the person names is still open.
- Gap 6: the same root that only reads, for the files a package ships.
- Gap 9: adx stays as it is: one code, one hint, one next step. The values of an issue stand
  in its message. Where one code covers several next steps, the tool splits the code; oriko
  splits `DOWNLOAD_FAILED`.
- Gap 10: adx exports two functions it has inside already, `issueAnswer` (an issue as data)
  and `atField` (an issue placed at a field after it is made). The pure code then raises
  issues of adx, and `core/issues.data.ts`, `read/issues.data.ts`, `core/errors.ts`, `raised`,
  `turnedEach` and `issueAt` go. To measure first: `atField` with a place below the field.
- Gap 8a: adx names the list command of a field only for an issue at the field itself, not
  for one below it. Inside adx only. Ends W9, W13, W26.
- Gap 8b: a step checks the values it carries together, as one call of its target, and
  leaves out what does not fit. Inside adx only. Ends W42; `profileOfCvChoices` goes.
- Gap 8c: a source may refuse the call with the issues that keep it from listing. adx does
  this already; it becomes a promise: a paragraph in the guide and a test. No code changes.
- Gap 8d: follows from 8c, adx does not change. A source whose list is empty refuses with a
  code of the tool that names how to make the first value, as `NO_CV` does today; oriko adds
  the same for profiles. Ends W8.
- Gap 8e: no change. That one source lists and checks is the core of rule 13: what a list
  shows is what a call may give. W5, W40, W51 stay as taken losses.
- Gap 11: adx does not change for `--replace` on a call that writes nothing (rule 15 asks for
  the refusal) and for the key order (a taken loss). The input limit below adx's own stays
  oriko's own code (W35). Open: text on stdin that no option reads passes without a word,
  against the sense of rule 15; whether adx can report it without ever waiting on an empty
  pipe is a question for the review, adx `TODO.md` #19.
- Gap 12a: the tool called alone takes the option of a root, since its answer depends on the
  folder (measured). A group alone and `schema` keep refusing it, since the folder changes
  nothing there (measured: the answers are byte-equal) and rule 15 refuses an option without
  effect. The refusal becomes one issue that says why and what to do, `UNKNOWN_OPTION` with
  "changes nothing here" and "leave the option out"; today a group answers two issues that
  mislead (`OPTION_BEFORE_COMMAND` and the folder read as a command). Inside adx only.
- Gap 12b: a root takes a required text with adx's word `does`,
  `root('home', envDir('ORIKO_HOME'), { does: 'holds the CVs, profiles and photos' })`,
  refused by the types and by `DECLARATION` at load when it is missing. `schema` shows the
  text and the default place, which adx adds itself. A handler still gets no path of a root.
- Gap 12c: `.at()` takes a root beside a field, `noCv.at(home, 'The data folder holds no CV')`.
  adx sets the path to the name of the root and ends the message with the place itself, so a
  handler still gets no path. No new name (`code.atRoot` is dropped). adx refuses at load a
  field that has the name of a root; to measure first whether it does so today. Ends W3, W4.
- Gap 12d: no gap of adx. adx has `global({ input, values })` and `global: false` on a
  command; W7 came from a note of the prototype that was taken over unchecked. oriko moved
  `--cv` and `--profile` to global input on adx afce499 (2026-12-09), with `global: false` on
  init, cvs, profiles, profile set, profile show and read; a `global: false` command may have a
  field named like a global one. Ends W7; W55 ended with 12a.
- Gap 13a: follows from gap 5, where input files lie in a root. `seed` of the test kit takes
  one folder per root, by the root's name: `{ seed: { home: '…', files: '…' } }`; this is its
  one form. A root without an entry starts empty, a valid state; a missing file shows as a
  failed probe that names the command. A key that is no root is refused, by the types for a
  tool and at the start for a program. No new name (`work` is dropped). Ends W23, W57 and the
  first half of W49.
- Gap 13b: no change. The probe of `--replace` needs an example that stages a write, and with
  13a the example of `read` names a posting of the seed. The finding of the probe says what
  is missing and not what to write instead; that goes to adx `TODO.md` #20. Ends W49.
- Gap 7a: a tool declares a program as it declares a remote:
  `program('soffice', { as: 'LibreOffice', paths: [...], missing: issue.noLibreOffice })`,
  listed in `tool({ programs: [soffice] })`. adx runs only a declared program and looks for it
  only at its paths; when it lies at none, adx raises the tool's code `missing`, which holds
  the hint to install it. `schema` lists the programs. New names, agreed by the person:
  `program`, `programs`, `paths` (the common word, in place of `places`), `missing`; `as` exists.
- Gap 7b: a declared program has the method `run`:
  `soffice.run({ args, put: { 'cv.docx': docx }, take: 'cv.pdf', seconds, env })`. adx makes a
  fresh folder, writes the files of `put`, starts the program there, reads `take` back and
  removes the folder; the handler touches no path. Only the variables of `env` pass.
  `seconds` is required. adx cannot lock a program in: that it writes only in its folder is
  the author's promise. To measure first: LibreOffice with a closed environment. New names,
  agreed by the person: `run`, `args`, `put`, `take`, `seconds`, `env`.
- Gap 7c: a run that changes something outside its folder is split as a request to a remote
  is: `git.change({ args, seconds })` only builds the run, and `act.send('the push', run)`
  runs it, never on a dry run (rule 5). oriko needs only `run`; the person decided to build
  both now. New name `change`, agreed by the person.
- Gap 7d: a run fails in three ways. The program lies at none of its paths: the tool's code
  `missing`. It ends with an error or leaves no file `take`: the tool's code `failed`. It runs
  longer than `seconds`: adx stops it and raises its own code `PROGRAM_TIMEOUT`, kind retry.
  `missing` and `failed` are required in `program(...)`, and `at`, the field of the call, is
  required in `run` and `change`, as it is for a file (gap 2). adx builds the message: the
  name from `as`, the exit code and the last lines of the error output, shortened. New names,
  agreed by the person: `failed`, `PROGRAM_TIMEOUT`.
- Gap 7d, what the other side said: one rule for a program and for a remote, inside adx only.
  The message holds fixed parts (the name, the exit code or the signal or the status, the
  seconds, the missing file) and then the text of the other side: in quotes, the last 20
  lines and at most 2000 characters, with a note when it was cut ("the last 20 of 340
  lines"), invisible characters escaped (gap 14), the paths of the run's folder replaced by
  the file name, and the values of `env` and a token struck out. The text never stands in a
  hint. Edge cases adx covers: exit code 0 and no file `take` is `failed`; error text on the
  plain output is read too, the error output first; a stop by a signal names the signal; a
  timeout shows the text up to then; no text is said as such; children of the program end
  with it. A remote shows only its status today (adx `core/refused.unmapped.ts`); it gets the same
  rule, which goes beyond the 15 gaps.
- Gap 7e: the test kit stands in for a program with the word it has for a server:
  `fake(soffice, run => ({ take: PDF }))`, `fake(soffice, () => exit(1, 'text'))`,
  `fake(soffice, 'missing')`, `fake(soffice, 'timeout')`. Under the kit a declared program is
  closed as the network is: only its fake runs, and a program without one is "not probed".
  The fake gets `args`, `put` and `env` of the run, and it holds for the tool in the process
  and for the program alike. New name, agreed by the person: `exit`. In oriko
  `tests/utils/soffice.ts` and the `mock.method` go.
- Gap 7f: everything a program may see lies in the folder of its run. `put` takes bytes, which
  adx writes, or a place, which adx links in and does not copy: `assets.dir('fonts')`, a
  folder of a root, or `soffice.dir('../Resources/fonts')`, a folder beside the program. A
  text for the program then holds relative names only, and a handler holds no path. One
  mechanism; a text with places in it is not needed. New name, agreed by the person: the
  method `dir` on a root and on a program. To measure first: fontconfig with relative
  folders, and links on Windows.
- Gap 14: inside adx only. A command adx names writes a character as itself only when it
  shows: a letter, a digit, a mark of punctuation, a symbol or the plain space; every other
  character is written as its bytes in `$'...'`. A property decides, no list of bad
  characters. The same function quotes the text of a program and of a server (gap 7d), and
  it covers the folder of a root. Limit that stays: bash, zsh and ksh read `$'...'`, not
  every shell. Ends W56.
- Gap 15a: inside adx only. `root.list()` tells three cases apart: a folder that is missing
  is an empty list, a folder answers its files, and anything else at its place is refused
  with adx's `NOT_A_DIRECTORY` at the root (gap 12c), where it counts as empty today, against
  rule 15. Ends W59 and the folder part of W6.
- Gap 15b: inside adx only. `root.list()` names every entry with the suffix, whatever it is,
  and the read of one that is no regular file refuses with the code that says what lies
  there, `NOT_A_FILE` at the field. adx follows no link on a read either, one rule with gap 1.
  Stricter than the old oriko, which read a CV through a link inside the data folder; the
  person agreed. `{ links: 'inside' }` is dropped. Ends the rest of W6.
- Gap 5, the download: no new concept, the remote and its `get` take it. A remote is declared
  for the open web with one setting in place of its address:
  `remote('web', { public: true, redirects: 5, seconds: 20, bytes: 10_000_000 })`, and
  `web.get(posting)` takes the whole address the call named and answers text or bytes. Only
  https, port 443 and a public address, checked again at every redirect; such a remote takes
  no `auth`. The limits stand in the declaration, and an author may only tighten them: adx
  has its own highest value for each (30 seconds and 16 MB as today, 5 redirects), which
  holds when a limit is left out, and a higher one is `DECLARATION`. `seconds` and `bytes`
  hold for every remote; `redirects` only with `public: true`. New names, agreed by the
  person: `public`, `redirects`, `bytes`; `seconds` is the word of gap 7b. Dropped after the
  person's objections: `publicUrl`, `publicWeb`, `inUrl`, `download`, `webFile`. Ends W45, W48.
- Gap 7, after two independent reviews (2026-11-28), point 1: `seconds` stands once in
  `program(...)`, required, and no longer in `run`; one limit for every run of a program.
  This overrides gap 7b for `seconds`.
- Gap 7 after the reviews, point 2: `as` stays on a program, required. The person chose
  consistency over one argument less: the first argument is the key (schema, messages to the
  author), `as` the word in a sentence to the caller, and what adx names in a message has an
  `as`. By the same rule a remote gets a required `as` too, which it lacks today.
- Gap 7 after the reviews, point 3: a run that takes longer than `seconds` raises a code of
  the tool, given as `timeout` in `program(...)`, required like `missing` and `failed` and
  made with `code()`: `program('soffice', { seconds, missing, failed, timeout: tooSlow })`.
  adx builds the message. adx's own code `PROGRAM_TIMEOUT` is dropped; this overrides gap 7d.
  New name, agreed by the person: `timeout`.
- Gap 7 after the reviews, point 4: `change` is built later, with the first tool that runs a
  program which changes something; the person reversed "build both now" (gap 7c), by
  "Nothing Speculative" of `~/.claude/rules/simplicity.md`. The form of 7c stays the plan.
  Known to be missing for it: a second form of `act.send`, which takes only a request to a
  remote and asks for a schema today, and a way to pass the person's access to a program
  (home, the SSH agent) through the closed environment. Until then the guide of `run` says
  it is for a program that leaves nothing behind. adx `TODO.md` #24.
- Gap 7 after the reviews, point 5: the fake of a program is data, not a function, so it
  reaches a tool that runs as a program too, as the fake of a remote does:
  `fake(soffice, { 'cv.pdf': PDF })` names the files the program leaves, in the form of
  `put`; `exit(1, 'text')`, `'missing'` and `'timeout'` stay. adx plays the program: it makes
  the folder, writes `put`, lays the files of the fake in place of the start and reads `take`
  back. adx records each run a fake answered, with its `args`, as it records the requests of
  a remote, so a test can check them. This overrides the function form of gap 7e.
- Gap 7 after the reviews, B1: `bytes` stands beside `seconds` in `program(...)`, required:
  the largest file adx reads back as `take`. A larger one is not read and is the code
  `failed`. The read had no limit in gap 7b.
- Gap 7 after the reviews, B2: under the test kit a program stays closed by default, and a
  test may name the programs that really run, `run(tool, argv, { programs: [soffice] })`, the
  word of `tool({ programs })` with the same meaning. oriko's `tests/api/convert.api.spec.ts`
  needs it: it runs the real LibreOffice and compares with Google Docs. The probes of
  `conformance` do not use it.
- Gap 7 after the reviews, B3: `run` links in a folder only from a root that only reads
  (gaps 5 and 6) or from the program's own folder; a folder of a root that takes writes is a
  type error there, so a run, which also starts on a dry run, cannot change the tool's data
  past adx (rules 5 and 9). A property decides. It is no lock: "only reads" is adx's word, not
  the system's. `change`, when it is built, takes any folder.
- Gap 7 after the reviews, B4: a correction of gap 7f. adx hands a handler no path; a fixed
  path the author knows, such as the font folder of the system, may stand as plain text in a
  text for the program, as oriko writes it into `fonts.conf` today. It cannot be linked in,
  and it gets no root, which would add an option to every command. Nothing to build.
- Gap 7 after the reviews, left as decided in the first round, on the person's word ("das
  reicht"): `take` stays the one answer of a run and is required; a run that answers text
  comes later with `change` (adx `TODO.md` #24). `failed` stays in `program(...)` beside
  `missing` and `timeout`; the second reviewer wanted it at each run, not discussed. `paths`
  stays a fixed list with no lookup in PATH; the second reviewer's lookup would weaken 7a,
  not discussed. To measure before gap 7 is built, since 7f hangs on them: LibreOffice with a
  relative `-env:UserInstallation` (it gets an absolute address today, `pdf/convert.ts`),
  fontconfig with relative folders and a relative `FONTCONFIG_FILE`, LibreOffice in a closed
  environment. If one fails, a handler needs the folder of its run in an argument, and that
  goes back to the person.
- Later, in adx `TODO.md`: #19 the review for weakened rules and new names, #20 the rules for
  how the toolkit treats the author.
