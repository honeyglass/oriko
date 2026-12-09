# adx workarounds

Each place where oriko on adx meets a gap of adx: what oriko builds around it with what adx
offers, the code of its own it keeps, or the behavior it loses, and the golden differences of
each move, with their sources.

adx removed the files this log cites; their last versions stay readable. Decision N means
decision N of https://github.com/honeyglass/adx/blob/aac7352/design/decisions.md, and the
proto/oriko README means https://github.com/honeyglass/adx/blob/bcf7b60/proto/oriko/README.md,
adx's sketch of oriko.

- W1 core/issues.schema.ts:38
  gap: a tool cannot raise `SCHEMA` itself; adx owns the code, and only `check()` raises it,
  against a schema (decision 78, guide "Input that has parts")
  call: `oriko plan --profile climb`, whose field `cv` fails its schema
  today: `SCHEMA` at `cv`, hint "Run the command for the accepted shape", command
  `oriko schema profile --home …`
  now: `SCHEMA` at `profile.cv` with adx's hint and the command `oriko schema profile`; the issue
  of oriko's own check (`core/check.ts`, which answers issues of its own, W41) is raised again
  through `check()` with `z.never(message)` and `{ as: Profile }`, or `{ as: Master }` for the CV,
  or `{ as: Block }` below `profile.blocks.<id>`, a patch, and the tool lists the shapes
  proposal: a tool can raise `SCHEMA` at a path with its own message and name the shape it shows
  kind: workaround
  golden: no difference
  open: since adx decision 102 (adx 369879b) the pure code raises the issue itself: `schemaIssues` of
  `core/issues.schema.ts` raises `SCHEMA` through `check()` with `z.never(message)` at its place in the
  file, below `FILE`, and names no shape. `placedIn` raises it again at the place of the call,
  with the shape that place lies in: a patch below `profile.blocks.<id>` the block's, anything
  else the shape of its file. So its command stays `oriko schema profile`, `master` or `block`,
  as on d5af3c7, whichever file the issue falls to (the tests "plan refuses what the check and
  the page plan find, below the file that holds it" and "profile set refuses a profile that does
  not fit its CV, and stores nothing", a patch item at `cv.blocks.awards.items.0.title` with
  `oriko schema master`). The part that always fails stays, since only `check()` raises `SCHEMA`
- W2 core/load.ts:59
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet"), and a
  stored file read through a root answers adx's refusals, which stand at no field (guide
  "Reading a file")
  call: `oriko plan --profile badjson`, and `oriko plan --profile big` with 1,100,000 bytes
  today: `INVALID_JSON`, kind `fix`, path `""`; and `INPUT_TOO_LARGE`, kind `fix`, path
  `profile`
  now: `STORED_INVALID`, kind `ask`, no path, message "profiles/badjson.json holds no JSON"; and
  `STORED_INVALID`, kind `ask`, no path. The byte limit `FILE_LIMITS.inputBytes` stays
  proposal: the issue of a stored file stands at the field of the call that names the file
  kind: loss
  golden: no difference
  closed: adx decision 93 (adx b2894e5), a stored file names its field and its word: `oriko plan --cv jane --profile
  badjson --home …/h` is `STORED_INVALID`, kind ask, at `profile`, "The profile
  profiles/badjson.json holds no JSON", command `oriko plan --cv jane --home …/h --profile`, which
  lists the profiles (decision 101); the code and its kind ask stay adx's (measured). The byte limit
  `FILE_LIMITS.inputBytes` stays
- W3 core/load.ts:137
  gap: a path cannot point into a stored file on its own; it starts with a field of the call
  (decision 69, proto/oriko README "What does not fit yet")
  call: `oriko plan --home FOLDER` on a data folder without a CV
  today: `NO_CV` at `home`
  now: `NO_CV` raised with `.issue()`, with no path
  proposal: a path can start at a root, for a folder no field of the call names
  kind: loss
  golden: no difference
  closed: adx decision 97 (adx b2894e5), `noStoredCv` raises `NO_CV` with `noCv.at(home, …)`:
  `oriko plan --home …/empty` is `NO_CV` at `home`, command `oriko init --home …/empty`
  (measured; golden call 129)
- W4 core/load.ts:137
  gap: a handler cannot see the folder of a root: the type `Root` of adx answers its name, its
  files and a list, and no path (guide "Reading a file")
  call: `oriko plan` on a data folder without a CV
  today: `NO_CV` at `home`, message "The data folder /…/.oriko holds no CV", or "does not exist"
  for a missing folder
  now: no path, message "The data directory holds no CV" for both; no call of `plan` answers which
  folder was searched, since `plan --help` names `ORIKO_HOME` and no path
  proposal: a handler can ask a root for the place it lies at, to show it in a message
  kind: loss
  golden: no difference
  closed: adx decision 97 (adx b2894e5), adx ends the message of an issue at a root with the
  folder of the call: "The data directory holds no CV, in …/empty" (measured), and for a missing
  default folder "…, in <ROOT>/home/.oriko" (golden call 129)
- W5 core/sources.ts:15
  gap: one source answers both the list of an option given without a value and the check of a
  value the call gives (guide "Options and their values")
  call: `oriko plan --profile acme --cv` with the CVs `erika` and `jane` stored
  today: the values `["jane"]`, only the CV the profile names
  now: every stored CV, `erika` and `jane`; `cvChoices` lists them all, since a narrowed list
  would refuse `--cv erika --profile acme` with `NOT_IN_LIST` in place of `CV_MISMATCH`
  proposal: a source can answer the list of an option apart from the check of a value
  kind: loss
  golden: no difference
  open: decision 101 keeps that one source lists and checks a field (rule 13: what a list shows is
  what a call may give), so this loss is taken: `oriko plan --profile acme --cv` lists erika and
  jane on adx 0103ea0 (measured)
- W6 core/home.ts:21
  gap: `root.list()` answers regular files only, and a walk and a list follow no link (adx
  `files/handle.ts:13`, guide "A command that changes something"); everything in the data
  folder that is no regular file is passed over
  call: `oriko plan --home …/inlink`, where `cvs/jane.json` is a link to `store/jane.json`
  inside the data folder
  today: `oriko cvs` lists jane with `fits: true`, and the old shell reads her, as `oriko show
  --home …/inlink` did until it moved. A folder
  or a pipe at `cvs/NAME.json` is refused with `NOT_A_FILE` at `cv`. A regular file `cvs`
  (`--home …/flat`) is refused with `PATH_REFUSED` at `home`, ENOTDIR in the message. A link at
  `cvs/NAME.json` that leads out of the data folder counts as a CV
  now: `NO_CV`; with another CV stored, the linked one is left out of the list and `--cv jane`
  is `NOT_IN_LIST`. A folder or a pipe at `cvs/NAME.json` is left out of the list the same way.
  A regular file `cvs` answers `NO_CV`, whose hint sends the caller to create a CV. A link that
  leads out of the data folder is passed over: that one is a check adx adds, not a loss.
  The profiles the same: a folder `profiles/folder.json` and a link `profiles/link.json` to
  `acme.json` inside the data folder are left out of `oriko profiles`, where the old program listed
  the folder with `NOT_A_FILE` and the link with `fits: true`; `oriko profile show --profile link`
  answers `NOT_IN_LIST`, where it answered the profile, and so does a name whose `NAME.posting.md`
  is a folder
  proposal: `list()` answers a link whose target is a regular file inside the root, and a folder
  of a root that is no folder is refused instead of counted as empty
  kind: loss
  golden: no difference
  closed: adx decision 92 (adx 20bf3d9), `oriko cvs` and `oriko profiles` list a link inside or
  out of the data folder, a folder and a pipe at `cvs/NAME.json` or `profiles/NAME.json` with
  `fits: false` and `issues: ["NOT_A_FILE"]`, and `--cv` and `--profile` list them; `oriko plan
  --cv inlink` is `NOT_A_FILE`, kind fix, no path, "cvs/inlink.json is a link, not a regular file"
  ("a directory", "a special file" for the others), and so is `oriko profile show --profile acme`
  when `profiles/acme.posting.md` is a folder; a regular file `cvs` is `NOT_A_DIRECTORY`, kind fix,
  no path, "cvs is a file, not a directory" (measured). A CV is no longer read through a link inside
  the data folder, as decision 92 states; an entry that is no regular file counts as a CV (W63)
- W7 core/options.ts:29
  gap: `--cv` and `--profile` are no global input, since a global field with a source would
  refuse the new name `init` takes (proto/oriko README "What does not fit yet")
  call: `oriko plan --cv jane`
  today: the plan of jane
  now: the same; each command puts the fields `cv` and `profile` of `core/options.ts` into its
  own input, with the sources of `core/sources.ts`
  proposal: one command can take a global field without its source
  kind: workaround
  golden: no difference
  closed: oriko moved `--cv` and `--profile` to global input on adx afce499 (2026-12-09), with
  `global: false` on init, cvs, profiles, profile set, profile show and read; a `global: false`
  command may have a field named like a global one
- W8 core/sources.ts:17
  gap: a tool cannot give a code of adx a hint, and a value outside the list of a field is adx's
  `NOT_IN_LIST` (proto/oriko README "A value outside a list is `NOT_IN_LIST`")
  call: `oriko plan --profile acme` in a data folder with a CV and without a profile
  today: `UNKNOWN_PROFILE` at `profile`, hint "Run the command for the shape of a profile, then
  store one with oriko profile set", command `oriko schema profile set`
  now: `NOT_IN_LIST` at `profile`, whose command `oriko plan --profile` answers an empty list;
  the pointer to `oriko profile set` is gone. `profile set` runs on adx too, but the gap stays:
  the empty list answers no step; `oriko profiles` names `oriko schema profile` in this case
  proposal: a source can name a step for an empty list, which adx then gives the issue as its
  command
  kind: loss
  golden: no difference
  open: decision 101 makes a source that refuses a promise (gap 8c), and gap 8d, a code of oriko
  for a data folder without a profile as `NO_CV` is for one without a CV, follows from it in oriko
  alone; it needs a new code and is not built: `oriko plan --profile globex --home …/noprof`, a
  data folder with the CV jane and no profile, is `NOT_IN_LIST` at `profile` with the command
  `oriko plan --home …/noprof --profile`, which answers `{"option":"profile","values":[]}` and no
  step, on adx 0103ea0 (measured); oriko `TODO.md` #31 tracks it (the person, 2026-11-30)
- W9 core/issues.ts:126
  gap: adx fills the command of an issue below a field from the source of that field (decision
  69, "adx fills `command` from the source of the first part")
  call: `oriko plan --home FOLDER --cv jane` on a CV with `"pages": 1` and more than one page of
  blocks
  today: `PAGE_OVERFLOW` at `pages`, with no command; `ROLE_TOO_LONG` at `person.role` the same
  now: `PAGE_OVERFLOW` at `cv.pages` with the command `oriko plan --home FOLDER --cv`, a list of
  CV names that does not help with the fix; `ROLE_TOO_LONG` at `cv.person.role` the same
  proposal: adx fills the list command only for an issue at the field itself, not below it
  kind: loss
  golden: no difference
  closed: adx decision 101 (adx 0103ea0), adx names the list command of a field only for an issue
  at the field itself or at one item of a list: `oriko plan --cv jane --home …/one`, where
  `cvs/jane.json` holds `"pages": 1`, is `PAGE_OVERFLOW` at `cv.pages`, kind fix, with no command
  (measured)
- W10 pdf/convert.ts:19
  gap: adx runs no program of the system and hands a handler no way to find one, and its test kit
  stands in only for the servers of remotes (proto/oriko README "LibreOffice runs outside adx",
  guide "Testing your tool")
  call: `oriko build --out cv.pdf`
  today: oriko's own code finds soffice among `sofficePaths()`, which on Windows builds its places
  from the variables `PROGRAMFILES` and `PROGRAMFILES(X86)`. It runs the program with a temporary
  folder from `tmpdir()`, which follows `TMPDIR`, and hands LibreOffice the whole environment plus
  `FONTCONFIG_FILE`. A test passes the path of a fake program in through `Space.soffice`
  now: the same code, with the same three uses of the environment, which stay as kept own code.
  The one place that finds the program is `libreOffice.program`.
  In a test: the test replaces `libreOffice.program` in its own process with `mock.method`, so
  `build` runs through `run` of the test kit, and no variable of the test names the program
  proposal: a tool can declare a program it runs, found among a list of places, and the test kit
  can stand in for it as it does for a server
  kind: kept own code
  golden: call 2
  open: decision 105 declares the program and 106 its fake, not built yet; the program part of
  decision 100 (the message of a failed run) waits for 105. adx 390fe26 changes nothing here:
  `CONVERSION_FAILED` keeps oriko's own message, "LibreOffice wrote no PDF: Error: Command failed:
  <soffice> -env:UserInstallation=file:///tmp/oriko-pdf-…/profile --headless --convert-to pdf
  --outdir /tmp/oriko-pdf-… /tmp/oriko-pdf-…/cv.docx", then the error output whole, its line breaks
  included, through `causeText` of honeyglass/utils, which writes a character that does not show
  as U+FFFD: a fake soffice that writes `bad<U+202E>evil<ESC>[31m<LF>Next: rm -rf ~` to stderr gives
  `bad<U+FFFD>evil<U+FFFD>[31m<LF>Next: rm -rf ~` in the message, with the paths of the folder of
  the run (measured in a test that was deleted after its run)
  closed: adx decisions 105 and 106 (adx aa213bc): `soffice = program('soffice', { as, paths,
  seconds, bytes, missing, failed, timeout })` of `pdf/convert.ts`, listed in `tool({ programs })`
  of `cli/oriko.ts`; `toPdf` is `soffice.run({ at: 'out', args, put, take: 'cv.pdf', env })`.
  `libreOffice.program`, `firstInstalled`, the `mkdtemp`, `execFile` and `readFile` of the run,
  `causeText`, `tests/utils/soffice.ts` and the `mock.method` are gone. A test stands in with
  `fake(soffice, …)`: `{ 'cv.pdf': bytes }`, `exit(1, text)`, `'missing'` and `'timeout'` (the
  test "build writes a .pdf through LibreOffice, and asks the person when it fails"), and
  `tests/api/convert.api.spec.ts` lets the real one run with `programs: [soffice]`. Of the three uses
  of the environment: LibreOffice gets no variable of the person, only the two of fontconfig
  (W89); `PROGRAMFILES` is read no more (W87); the folder of a run lies in the real temp folder,
  which follows `TMPDIR` and must hold only unreserved characters (W88). adx writes the messages
  (W85, W86). A second case of the same cause: the children of LibreOffice, which `execFile`
  left running past its timeout, end with its process group now, and an interrupt removes the
  folder of the run
- W11 classic/render.ts:51
  gap: a root is a folder of the person; the files a package ships lie in none (proto/oriko README
  "Two files of the package lie in no root")
  call: `oriko build --out cv.docx`, and `oriko build --out cv.pdf` for the fonts
  today: the icons under `assets/` and the fonts under `assets/fonts` are read with node:fs
  now: the same, by oriko's own code; the fonts reach LibreOffice through its font configuration
  (pdf/convert.ts:88)
  proposal: a tool can declare a read-only root for the files it ships
  kind: kept own code
  golden: call 2
  open: adx decision 96 (adx 9de3e5c) names a root that only reads for the files a package
  ships, but adx has no source for such a root: envDir, marker and cwd name folders of the person
  or of the call. The coordinator held the point for the person (2026-11-29); the icons stay read
  with node:fs. The fonts reach LibreOffice as a path in `fonts.conf`, by no read, which 96 does
  not cover (gap 7, B4)
  closed: adx decision 96 (adx 91224dc), a root at a fixed absolute path that only reads:
  `assets` of `core/home.ts`, `root('assets', join(import.meta.dirname, '..', 'assets'), { does,
  readOnly: true })`. `shippedIcons` of `classic/render.ts` reads the six icons through it with the
  photo byte limit, inside the call, and `cli/build.ts` hands them to `render`, since adx refuses a
  read of a root outside a call (`DECLARATION`, measured). The root takes no option and `schema`
  shows no place. This closes the icons and the placeholder (W39) only: the fonts stay a path in
  `fonts.conf` for LibreOffice, no read, which W74 keeps open (gap 7, decision 105)
  closed: adx decision 96 (adx 7675650), a refusal of a file no field chose in a root at a fixed
  path is kind bug, hint "Stop and tell the person: the files the tool ships are missing or wrong,
  so its install is broken", so a missing icon is no longer `FILE_NOT_FOUND` of kind fix, "Name a
  file that exists" (review B1). `build --out x.docx --dry-run` with the icons missing answers
  `FILE_NOT_FOUND` at `assets`, kind bug, exit 2, "The icon gone/job-pin.png is not in the root
  assets, in <repo>/assets"; an icon that is a folder `NOT_A_FILE` at `assets`, kind bug, with
  the same hint (measured). The message still ends with the install folder, which adx decision 97
  allows at a root (tests/api/run.api.spec.ts)
- W12 cli/build.ts:149
  gap: a file read through a root answers adx's refusals, which stand at no field, and a file past
  the limit is `STORED_INVALID` (guide "Reading a file")
  call: `oriko build --profile piped --out p.docx --dry-run`, whose profile names `cvs/pipe.png`, a
  pipe
  today: `NOT_A_FILE` at `person.photo`; a missing photo `FILE_NOT_FOUND`, a link out of the data
  folder `PATH_OUTSIDE`, a photo past 20,000,000 bytes `INPUT_TOO_LARGE` of kind fix, each at
  `person.photo`
  now: `NOT_A_FILE`, `FILE_NOT_FOUND` and `PATH_OUTSIDE` with no path, in adx's words, such as
  "cvs/pipe.png is no file"; a photo past the limit `STORED_INVALID`, kind ask, no path. The byte
  limit `FILE_LIMITS.photoBytes` stays. Since adx 20bf3d9 (decision 92) a pipe is `NOT_A_FILE`,
  "cvs/pipe.png is a special file, not a regular file", and a link out of the data folder is no
  longer `PATH_OUTSIDE` but `NOT_A_FILE`, "… is a link, not a regular file", as is a link inside
  it (W65); each still with no path (measured)
  proposal: the issue of a file that a stored value names stands at the field of the call that named
  the stored file, below it at the path of the value
  kind: loss
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5), the photo stands at the field of the file that names
  it: the profile when it sets the photo, else where the CV stands, which for a CV only a profile
  names is `profile` (W70): `oriko build --profile piped --out p.docx --dry-run` is `NOT_A_FILE`
  at `profile`, a missing photo of a profile `FILE_NOT_FOUND` at `profile`, a photo past the limit
  `STORED_INVALID` at `profile` (tests/api/run.api.spec.ts), and the photo of the CV, `oriko build
  --cv jane --out cv.docx --dry-run --home …/h` without `photo.png`, `FILE_NOT_FOUND` at `cv`, "The
  photo photo.png is not in the root home" (measured). The issue stands at the top field, not
  below it at `person.photo`, since `at` takes a top field or a root (93). The byte limit stays
- W13 classic/render.ts:94
  gap: adx fills the command of an issue below a field from the source of that field (decision 69,
  "adx fills `command` from the source of the first part")
  call: `oriko build --profile bad --out p.docx`, whose profile names a photo that is no picture
  today: `PHOTO_UNREADABLE` at `person.photo`, with no command
  now: `PHOTO_UNREADABLE` at `profile.person.photo`, or `cv.person.photo` for the photo of the CV
  (decision 69), with the command `oriko build --out p.docx --profile`, a list of profiles that does
  not help with the fix
  proposal: adx fills the list command only for an issue at the field itself, not below it
  kind: loss
  golden: no difference
  same gap as: W9
  closed: adx decision 101 (adx 0103ea0): `oriko build --profile bad --out p.docx --home …/h`,
  whose profile names `cvs/bad.png` that holds text, is `PHOTO_UNREADABLE` at
  `profile.person.photo`, kind fix, with no command (measured)
- W14 cli/build.schema.ts:26
  gap: a path field of a root takes a path relative to the root only; an absolute path is
  `PATH_OUTSIDE` also when it leads inside the root (adx `files/paths.ts`, `partsOf`; guide
  "Files the call names")
  call: `oriko build --out "$PWD/cv.docx"`
  today: writes `cv.docx` into the working directory and answers `out: "cv.docx"`
  now: `PATH_OUTSIDE` at `out`, "… leads out of the root work"
  proposal: a path field takes an absolute path whose real place lies inside the root, and answers
  it relative to the root
  kind: loss
  golden: no difference
  closed: adx decision 96 (adx 9de3e5c), a path field takes an absolute path whose way leads into
  its root: `oriko build --out "$PWD/cv.docx"` writes `cv.docx` and answers `file: "cv.docx"`, and
  an absolute path outside the working directory is `PATH_OUTSIDE` at `out` (measured;
  tests/api/run.api.spec.ts). No code of oriko changed; `docs/cli.md` and the skill no longer say
  that `--out` is relative
- W15 cli/build.ts:98
  gap: adx answers a system error of a write as `SYSTEM_REFUSED`, kind ask, at no field, whatever
  the error (guide "Files the call names", "A full disk")
  call: `oriko build --out sealed/cv.docx`, where `sealed` is a folder the caller may not write to
  today: `PATH_REFUSED` at `out`, kind fix, "The system refused …/sealed/cv.docx: EACCES"
  now: `SYSTEM_REFUSED`, kind ask, no path, "open of …/sealed/.<uuid>.adx-tmp failed with EACCES";
  the agent stops and asks the person where it could pass another `--out`
  proposal: a system error on a path the input names stands at that field, and its kind follows who
  can solve it: a missing right for the caller, a full disk for the person
  kind: loss
  golden: no difference
  open: adx decision 93 (adx b2894e5) places it at the field: `oriko build --out sealed/x.docx` is `SYSTEM_REFUSED`
  at `out`, kind ask (tests/api/run.api.spec.ts); the kind waits for decision 94, `PATH_REFUSED`,
  package 5
  closed: adx decision 94 (adx 9de3e5c): `oriko build --out sealed/x.docx` is `PATH_REFUSED` at
  `out`, kind fix, "open of sealed/x.docx failed with EACCES", hint "Pass another path, or ask the
  person for the rights on this one", and nothing is written; a folder on the way that nobody may
  enter, `--out barred/x.docx --dry-run`, is the same with "lstat of barred/x.docx failed with
  EACCES" (measured; tests/api/run.api.spec.ts). `--out` is the one path field of oriko. A system
  error at a stored file stays `SYSTEM_REFUSED`, kind ask (W27, W43, W44, W60)
- W16 cli/build.schema.ts:26
  gap: adx resolves the target of a write before it stages the file, and a link at the target that
  leads nowhere fails there (adx `files/paths.ts`, `target`)
  call: `oriko build --out loop.docx --dry-run`, where `loop.docx` is a link to itself
  today: exit 0; the real run replaces the link with the file, as it replaces any link at `--out`
  now: `SYSTEM_REFUSED`, kind ask, no path, "realpath of …/loop.docx failed with ELOOP"
  proposal: a link at the target of a write that leads nowhere is replaced like any other link
  kind: loss
  golden: no difference
  closed: adx decision 92 (adx 20bf3d9), `oriko build --out loop.docx --dry-run` is exit 0 with
  `replaces: true`, and the real run replaces the link with the file (measured)
- W17 cli/build.ts:98
  gap: a write answers its file as the call named it, cleaned, not by its real place inside the root
  (guide "Files the call names")
  call: `oriko build --out latest/cv.docx`, where `latest` is a link to the folder `reports` of the
  working directory
  today: writes `reports/cv.docx` and answers `out: "reports/cv.docx"`
  now: writes `reports/cv.docx` and answers `file: "latest/cv.docx"`; no answer names the folder the
  file landed in
  proposal: a write answers the real place of its file inside the root beside the path the call gave
  kind: loss
  golden: no difference
  closed: adx decision 92 (adx 20bf3d9), no write goes through a link on the way: `oriko build
  --out latest/cv.docx` is `NOT_A_DIRECTORY` at `out`, kind fix, "latest/cv.docx goes through latest,
  which is a link, not a directory", and nothing is written (measured), so no link makes the path a
  write answers differ from its real place. The write through the folder link is lost (W61); a
  name the disk keeps in another spelling stays open (W66)
- W18 cli/build.ts:93
  gap: a write follows a link at its target to a file inside the root and writes through it, while
  the guide says a link at the target is replaced and adx never writes through a link (guide "Files
  the call names"; adx `files/paths.ts`, `linkedFile`)
  call: `oriko build --style terminal --out link.docx`, where `link.docx` is a link to `real.docx`
  of the working directory, 8 bytes with mode 600
  today: the rename replaces the link with the built file; `real.docx` stays as it was
  now: `TARGET_NOT_A_FILE` at `out`, kind fix, "link.docx is a link to another file, which the
  write would change"; `link.docx` stays the link and `real.docx` keeps its 8 bytes and mode 600.
  `targetIssue` of `core/home.ts` refuses a target that `exists` and that `work.list()` of its
  folder does not hold, before anything is staged. A link that leads nowhere or out of the working
  directory passes, and adx replaces it with the file. The old behavior, the link replaced by the
  built file, stays lost: oriko could keep it only by reading the working directory itself
  proposal: a link at the target of a write is replaced, as the guide says, or the answer names the
  real file the write changed
  kind: workaround
  golden: no difference
  same gap as: W17
  closed: adx decision 92 (adx 20bf3d9), `oriko build --style terminal --out link.docx` is exit 0:
  the link is replaced by the built file, mode 644, and `real.docx` keeps its 8 bytes and mode
  600, the behavior of the old program (measured)
- W19 classic/images.ts:52
  gap: adx reads a file only inside a root (guide "Reading a file"; proto/oriko README "`photo set`
  has the same gap", adx TODO #6)
  call: `oriko photo set --file ~/Pictures/me.png --cv jane`
  today: the picture is read from anywhere on the disk, with the photo byte limit and the refusal of
  what is no regular file; a relative path starts at the working directory of the call
  now: the same, by oriko's own code: `squarePhoto` reads through `readBounded` of `core/files.ts`,
  with `FILE_LIMITS.photoBytes`, and resolves a relative path against the working directory of the
  process
  proposal: an allow-list of the folders the person opens, so a root can hold a file the person names
  anywhere on the disk
  kind: kept own code
  golden: calls 2 and 14
  open: adx decision 96 (adx 9de3e5c) gives the root that only reads, `files` at `~`, but a path
  field takes a path relative to its root, so `--file me.png` would start at the home folder, not
  at the working directory. The coordinator held the point for the person (2026-11-29); `photo
  set` keeps `readBounded`
  closed: adx decision 96 (adx 91224dc): `--file` is `inFile([here, files], { as: 'photo' })`, with
  `here` on the working directory and `files` at `~` (`--files`, ORIKO_FILES), both only reading.
  `oriko photo set --file me.png` reads `me.png` of the working directory (golden 118 to 120),
  `--file ~/Pictures/me.png` the file below the home folder, `--files FOLDER` a file below
  FOLDER, each named from `/` in the step, and a path outside both roots is `PATH_OUTSIDE` at
  `file` (test "photo set reads a picture below the home directory or --files, and nothing outside
  both" of tests/api/run.api.spec.ts, which runs the program with HOME at a scratch folder, since
  `run` of the kit keeps the home folder its own). `squarePhoto` takes the bytes adx read; `photo
  set` no longer calls `readBounded`. W73 logs what is stricter
- W20 classic/photo.schema.ts:12
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet")
  call: `oriko photo set --file missing.png`, `oriko photo set --file .`, and
  `oriko photo set --file huge.png` with 20,000,001 bytes
  today: `FILE_NOT_FOUND`, `NOT_A_FILE` and `INPUT_TOO_LARGE` at `file`, kind fix
  now: `NO_PICTURE`, `PICTURE_NOT_A_FILE` and `PICTURE_TOO_LARGE` at `file`, kind fix, with the
  message and the hint of today; `PATH_REFUSED`, which adx does not own, keeps its name
  proposal: a tool can raise one of adx's codes for a file the tool's own code read, at the field that
  named the file
  kind: loss
  golden: call 2
  same gap as: W2
  closed: adx decision 96 (adx 91224dc): adx reads the picture, so it raises its own codes at `file`:
  `FILE_NOT_FOUND`, `NOT_A_FILE` (a folder, a pipe) and `INPUT_TOO_LARGE`, each kind fix, and
  `PATH_REFUSED` for a file nobody may read (measured). `NO_PICTURE`, `PICTURE_NOT_A_FILE` and
  `PICTURE_TOO_LARGE` are gone; the photo byte limit stands in the text of `--file`
- W21 classic/images.ts:72
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet")
  call: `oriko photo set --file me.png`, where the read of `me.png` fails with a system error outside
  the list of `core/files.ts` that the caller fixes, such as EIO
  today: `SYSTEM_REFUSED` at `file`, kind ask, "The system refused …/me.png: EIO"
  now: the system error goes to adx with `failed`: `SYSTEM_REFUSED`, kind ask, no path, "open of
  …/me.png failed with EIO", adx's hint. Read in adx `core/refused.unmapped.ts`, not measured: no
  test can make a read fail with EIO
  proposal: a tool can raise one of adx's codes for a file the tool's own code read, at the field that
  named the file
  kind: loss
  golden: no difference
  same gap as: W2
  closed: adx decision 96 (adx 91224dc): adx reads the picture through a path field, so a system error
  outside the list of 94 is `SYSTEM_REFUSED` at `file`, kind ask (93). Read in adx
  `files/handle.system.ts`, not measured: no test can make a read fail with EIO
- W22 classic/photo.ts:98
  gap: a stored file read through a root answers adx's refusals, which stand at no field (guide
  "Reading a file")
  call: `oriko photo set --file me.png --profile badjson`, whose file holds `{`
  today: `INVALID_JSON`, kind fix, path `""`; a profile past 1,000,000 bytes `INPUT_TOO_LARGE` at
  `profile`
  now: `STORED_INVALID`, kind ask, no path; a profile past 1,000,000 bytes (`--profile big`,
  1,100,000 bytes) `STORED_INVALID`, kind ask, no path, "profiles/big.json holds more than 1000000
  bytes", so the byte limit `FILE_LIMITS.inputBytes` stays
  proposal: the issue of a stored file stands at the field of the call that names the file
  kind: loss
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5): `oriko photo set --file … --profile badjson --home …/h` is
  `STORED_INVALID`, kind ask, at `profile`, "The profile profiles/badjson.json holds no JSON"
  (measured); a profile past the limit the same at `profile`. The byte limit stays
- W23 classic/photo.ts:49
  gap: the test kit can give a probe no file outside every root: `conformance` calls each example in
  an empty working directory and copies only the seed of the data folder (guide "Testing your tool")
  call: `conformance(t, oriko, { seed })`, which probes `oriko photo set`
  today: no conformance; the old shell has no example
  now: without an example, the probe "raw JSON input" fails ("has a required field and no example,
  so no probe can call it validly") and five probes are todo. The example names the placeholder of
  the package, `assets/placeholder.png`, relative to the repository's root, for the profile `acme`
  of the seed, which has no photo of its own. It passes only while the process of the test runs in
  the repository's root, and `conformance` with the program would run it in a scratch folder
  proposal: the samples of the test kit can name files a probe finds at a plain path, such as a
  folder copied in as the working directory of each probe, against which the call resolves the path
  kind: workaround
  golden: call 14
  open: adx decision 104 (adx 9de3e5c) is taken, `seed: { home }` in
  tests/api/conformance.api.spec.ts, but the example still names `assets/placeholder.png`, since
  `photo set` reads no root yet (W19); it falls away with W19
  closed: adx decisions 96 and 104 (adx 91224dc): the example names `me.png`, which a seed of the root
  `here` puts into the working directory of each probe (`seed: { home, here }`), so it no longer
  depends on the folder the test runs in
- W24 classic/images.ts:52
  gap: adx hands a handler no working directory of the call, and `run` of the test kit sets only the
  root made with `cwd` and leaves `process.cwd()` as it is (guide "Testing your tool")
  call: `run(oriko, ['photo', 'set', '--file', 'me.png'], { cwd })` in a test
  today: the old shell resolves the picture against the working directory the test passes in
  now: the picture is resolved against the working directory of the process, so a real call is the
  same as today, and a test names the picture by its absolute path
  proposal: a handler can ask for the working directory of the call, which the test kit sets with
  `cwd`
  kind: workaround
  golden: no difference
  open: waits with W19; a path field of the root `files` would start at that root, and no handler
  would need the working directory
  closed: adx decision 96 (adx 91224dc): a relative `--file` counts from the root `here`, the working
  directory of the call, which `run` of the test kit sets with `cwd`; no handler needs it
- W25 classic/photo.ts:55
  gap: a write follows a link at its target to a file inside the root and writes through it, while
  the guide says a link at the target is replaced (guide "Files the call names"; adx
  `files/paths.ts`, `linkedFile`)
  call: `oriko photo set --file me.png --replace`, where `cvs/jane.png` is a link to
  `store/jane.png` of the data folder
  today: the rename replaces the link with the photo; `store/jane.png` stays as it was
  now: `TARGET_NOT_A_FILE` at `cv`, kind fix, "cvs/jane.png is a link to another file, which the
  write would change"; `cvs/jane.png` stays the link and `store/jane.png` as it was. The same for a
  link to a stored file that is no photo, such as `profiles/acme.png` to `../cvs/jane.json`, at
  `profile`, and `cvs/jane.json` stays as it was. `targetIssue` of `core/home.ts` refuses the photo
  when it `exists` and `home.list()` of its folder does not hold it, before anything is staged; the
  file that names the photo comes from that list already. A link that leads nowhere or out of the
  data folder passes and is replaced, with `--replace`, and its target stays as it was. The old
  behavior, the link replaced by the photo, stays lost
  proposal: a link at the target of a write is replaced, as the guide says, or the answer names the
  real file the write changed
  kind: workaround
  golden: no difference
  same gap as: W17
  closed: adx decision 92 (adx 20bf3d9), `oriko photo set --file me.png` at a link `cvs/jane.png`
  to `store/jane.png` is adx's `ALREADY_EXISTS`, kind fix, no path, "cvs/jane.png is a link"; with
  `--replace` the link itself is replaced by the photo, mode 600, and `store/jane.png` stays
  byte-equal; the same for a link to `../profiles/acme.json`, which stays byte-equal (measured)
- W26 edit/apply.ts:94
  gap: adx fills the command of an issue below a field from the source of that field (decision
  69, "adx fills `command` from the source of the first part")
  call: `oriko cv update --json '{"pages":3}'` on a CV that holds two blocks with the id `awards`
  today: `DUPLICATE_ID` at `blocks.awards`, with no command; `UNTITLED_NOT_ALONE` the CV holds
  before the edit the same
  now: `DUPLICATE_ID` at `cv.blocks.awards` with the command `oriko cv update --pages 3 --cv`, a
  list of CV names that does not help with the fix
  proposal: adx fills the list command only for an issue at the field itself, not below it
  kind: loss
  golden: no difference
  same gap as: W9
  closed: adx decision 101 (adx 0103ea0): `oriko cv update --json '{"pages":3}' --home …/twice`
  on a CV with two blocks `awards` is `DUPLICATE_ID` at `cv.blocks.awards`, kind fix, with no
  command (measured); `profile set` on a CV that holds two blocks of one id the same
- W27 edit/save.ts:32
  gap: adx answers a system error of a write as `SYSTEM_REFUSED`, kind ask, at no field, whatever
  the error (guide "Files the call names", "A full disk")
  call: `oriko block remove --json '{"id":"awards"}'`, where `cvs` of the data folder is a folder
  the caller may not write to
  today: `PATH_REFUSED` at `home`, kind fix, "The system refused …/cvs/jane.json: EACCES"
  now: `SYSTEM_REFUSED`, kind ask, no path, "open of …/cvs/.<uuid>.adx-tmp failed with EACCES", state
  "Nothing was changed. The temporary file was removed."
  proposal: a system error on a path the input names stands at that field, and its kind follows who
  can solve it: a missing right for the caller, a full disk for the person
  kind: loss
  golden: no difference
  same gap as: W15
  closed: adx decision 93 (adx b2894e5), a system error of a file stands at its field: `oriko block remove --json
  '{"id":"awards"}'` with `cvs` of mode 555 is `SYSTEM_REFUSED` at `cv`
  (tests/api/run.api.spec.ts). The kind ask stays a taken loss: decision 94 keeps every
  error at a stored file `SYSTEM_REFUSED`, and its message stays as adx builds it (93)
- W28 edit/save.ts:27
  gap: a stored file read through a root answers adx's refusals, which stand at no field (guide
  "Reading a file")
  call: `oriko block remove --json '{"id":"awards"}'` on a data folder whose only CV `cvs/bad.json`
  holds `{`
  today: `INVALID_JSON`, kind fix, path `""`, "The file …/cvs/bad.json is not valid JSON"; a CV past
  1,000,000 bytes `INPUT_TOO_LARGE` at `cv`
  now: `STORED_INVALID`, kind ask, no path, "cvs/bad.json holds no JSON"; a CV past the limit the same
  code. The byte limit `FILE_LIMITS.inputBytes` stays
  proposal: the issue of a stored file stands at the field of the call that names the file
  kind: loss
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5): `oriko block remove --json '{"id":"awards"}' --home …/bad` is
  `STORED_INVALID`, kind ask, at `cv`, "The CV cvs/bad.json holds no JSON", command `oriko block
  remove --id awards --home …/bad --cv` (measured). The byte limit stays
- W29 edit/issues.ts:26
  gap: a code has one fixed hint, declared once with `code()`, so a hint cannot name a value of
  the issue (guide "Refusing bad input with a hint"; proto/oriko README "A code has one hint")
  call: `oriko item update --json '{"block":"awards","index":2,"value":{"note":"x"}}'`, and
  `oriko block move --json '{"id":"awards","before":"northwind"}'`
  today: `INDEX_OUT_OF_RANGE` with the hint "Use an index from 0 to 1", or "The list is empty; add
  an item first"; `OTHER_COLUMN` with the hint "Use an anchor of the right column:
  programming-languages, …, interests"
  now: the values move into the message: "There is no place 2 for this edit; the edit takes the
  places 0 to 1" (for an add the place past the end, which appends, counts too), or "…; the list is
  empty", with the hint "Use a place the message names; to an empty list, add an item first"; and
  "The block awards stands in the right column, the anchor northwind does not; the anchors of the
  right column: programming-languages, …, interests", with the hint "Use an anchor of the column the
  block stands in, one the message lists". Every fact stays, in the message
  proposal: an issue can carry a hint of its own beside the hint its code declares, from values the
  issue holds, as a tool raises it
  kind: workaround
  golden: no difference
  open: taken: decision 102, one code keeps one kind, one hint and one next step, so the values
  stay in the message
- W30 profile/set.ts:45
  gap: a handler cannot tell an empty input from none, since options and `--json` fill one object,
  and text piped to stdin that no `--json -` reads is ignored without a word (guide "How adx reads
  a call", "Options")
  call: `oriko profile set --profile globex --json '{}'`, and `oriko profile set --profile globex`
  with `{"cv":"jane"}` piped to stdin
  today: `--json '{}'` stores an empty profile, exit 0; the piped call stores `{"cv":"jane"}`
  now: both are refused with `NOTHING_TO_STORE`, kind fix, by the `check` of the command, since
  every field of a profile is optional and the piped call would else store an empty profile, with
  `--replace` over the stored one (D11). An empty profile can no longer be stored
  proposal: a handler can ask whether the call gave any input at all, and a call with text on
  stdin that no option reads is refused, or names the text in its answer
  kind: loss
  golden: no difference
  open: text on stdin that no option reads waits for adx `TODO.md` #19, as decision 103 says; an
  empty input against none is taken: decision 103 leaves gap 11 as it is and adds nothing for it
- W31 profile/issues.ts:13
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet"), and a path
  starts with a field of the input, while `--json` is an option of adx (decision 69)
  call: `oriko profile set --profile globex`
  today: `MISSING_INPUT` at `json`, kind fix, hint "Run the command for the input shape, then pass it
  with --json or through stdin", command `oriko schema profile set`
  now: `NOTHING_TO_STORE` with no path, kind fix, message "The call names no field of the profile,
  only its name", hint "Run the command for the input shape, then pass it with --json, or through
  stdin with --json -", command `oriko schema profile set`
  proposal: a tool can raise an issue at an option adx gives every command, such as the one that
  takes the whole input
  kind: loss
  golden: no difference
  same gap as: W2
  open: taken: decision 95, adx does not hand out its codes, so `NOTHING_TO_STORE` stays oriko's, at
  no field
- W32 profile/set.ts:112
  gap: a handler gets the input as its schema answers it, with the keys in the order of the schema,
  not of the call (guide "FAQ", `plan` gets `z.output` of the schema)
  call: `oriko profile set --profile globex --json '{"order":["awards"],"cv":"jane"}'`
  today: the profile is stored as the call gave it: `order`, then `cv`
  now: `cv`, then `order`, in the order of the shape `Profile`: `cv`, `person`, `order`, `blocks`,
  and `role` before `photo` in `person`; a patch inside `blocks` keeps the order of the call. The
  same input in the order of the shape gives the same bytes as today. A profile whose content is
  that of the stored one, so that `changes` finds nothing, keeps the stored text: a profile the old
  program stored in another key order is the same profile again, `unchanged: true`, and nothing is
  written (decision 81)
  proposal: a handler can read the input object as the call gave it, beside its parsed value
  kind: loss
  golden: no difference
  open: taken: decision 103, the key order stays adx's (gap 11, a taken loss)
- W33 profile/list.ts:60
  gap: a stored file read through a root answers adx's refusals, which end the call (guide "Reading
  a file")
  call: `oriko profiles` with `profiles/badjson.json` holding `{`, and with `profiles/sealed.json` of
  mode 000
  today: the list goes on and shows the profile with `fits: false` and `issues: ["INVALID_JSON"]`,
  or `["INPUT_TOO_LARGE"]` for a file past 1,000,000 bytes; the sealed one with `["PATH_REFUSED"]`
  now: the list goes on and shows `issues: ["STORED_INVALID"]` for the first two, and
  `["SYSTEM_REFUSED"]` for the sealed one: the list takes a refusal of adx (its `Refused`) of the
  reads of one profile as that profile's codes, with `$try`; any other error is a bug and ends the
  call. `oriko profile show --profile badjson` answers `STORED_INVALID`, kind ask, no path, as W2
  says
  proposal: a read of a stored file can answer its refusal as a value, so a list can name a broken
  file and go on
  kind: workaround
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5), decision 93 makes this the way: "A list that goes on past a broken file
  needs nothing from adx: the tool takes the refusal of one read and reads the next". So the `$try`
  around the read stays, and "Falls away" of gap 2 does not hold for it. `profiles` has no field, so the list reads each profile and its CV
  at the data folder, through `atHome` of `core/load.ts`: `oriko profiles --home …/h` shows badjson
  with `issues: ["STORED_INVALID"]` (measured)
- W34 profile/set.ts:56
  gap: a write follows a link at its target to a file inside the root and writes through it, while
  the guide says a link at the target is replaced (guide "Files the call names"; adx
  `files/paths.ts`, `linkedFile`)
  call: `oriko profile set --profile evil --json '{"cv":"jane"}' --replace`, where
  `profiles/evil.json` is a link to `../cvs/jane.json`
  today: the link is replaced by the profile, and `cvs/jane.json` stays as it was
  now: `TARGET_NOT_A_FILE` at `profile`, kind fix, "profiles/evil.json is a link to another file,
  which the write would change"; the link and `cvs/jane.json` stay as they were. The link is not in
  the list of profiles, and `fresh` refuses nothing, so `targetIssue` of `core/home.ts` refuses the
  target before anything is staged. A link that leads nowhere or out of the data folder passes and
  is replaced, with `--replace`. The old behavior, the link replaced by the profile, stays lost
  proposal: a link at the target of a write is replaced, as the guide says, or the answer names the
  real file the write changed
  kind: workaround
  golden: no difference
  same gap as: W17
  closed: adx decision 92 (adx 20bf3d9), `oriko profile set --profile evil --cv jane` at a link
  `profiles/evil.json` to `../cvs/jane.json` is adx's `ALREADY_EXISTS`, kind fix, no path,
  "profiles/evil.json is a link"; with `--replace` the link itself is replaced by the profile,
  mode 600, and `cvs/jane.json` stays byte-equal, the behavior of the old program; a folder at the
  target with `--replace` is adx's `NOT_A_FILE` at no field (measured)
- W35 core/issues.ts:71
  gap: adx reads the input itself, `--json -` up to 1,048,576 characters (adx `STDIN_LIMIT`), and
  hands a handler its value only, so a tool cannot set the limit of its input (guide "What every
  tool gets", the limits a call meets); and a tool cannot raise a code adx owns
  call: `oriko profile set --profile globex --json -` with a profile of 1,020,013 bytes on stdin, and
  `oriko item add --json -` the same
  today: `INPUT_TOO_LARGE` at `json`, kind fix, for an input past 1,000,000 bytes as the call gave it
  now: `JSON_TOO_LARGE` with no path, kind fix, hint "Send at most 1000000 bytes; a CV is a few
  thousand", from the `check` of `profile set` and of the 13 edits, which call `oversized` of
  `core/issues.ts`. The limit counts the value as compact JSON, so an input whose text is larger
  only by its spaces passes, where it was refused. `init` the same: `oriko init --cv padded
  --dry-run --json -` with the input of a new CV and 1,020,000 spaces before its last `}` on stdin,
  1,020,079 bytes, was `INPUT_TOO_LARGE` at `json` (the old `cli/input.ts`) and passes now;
  with a `role` of 1,020,000 characters it is `SCHEMA` at `role`, "Too big: expected string to have
  <=300 characters". `init` calls no `oversized`: `NewCv` is a strict object, so it refuses every
  key it does not name, `cv` is an id of at most 60 characters, `language` two letters and the
  three other fields texts of at most 300 characters, so no input that passes the schema can pass
  the limit
  proposal: a tool sets the limit of its input, counted in bytes of the text the call gave
  kind: workaround
  golden: no difference
  open: taken: decision 103, a tool's own input limit below adx's stays the tool's code, `oversized`
- W36 core/sources.ts:32
  gap: a source answers choices or `needs()`, and nothing else; it cannot refuse the call for what
  keeps it from listing (guide "Options and their values"; adx `values/ask.ts`). That adx answers
  a `Refused` a source throws as the refusal of the call is no promise of the guide: it holds because
  `refusedOf` of adx `core/refused.failed.ts` keeps a `Refused` with its issues as it comes,
  wherever it was thrown
  call: `oriko show --block` and `oriko show --block awards` on a data folder without a CV
  today: `NO_CV` at `home`, from the list of `--block` and from `show` alike; with several CVs and
  no `--cv` `CV_REQUIRED`, and a CV that fails its shape `SCHEMA`
  now: the same codes: the source of `--block` throws adx's `Refused` with the issues that keep the
  CV from being shown (`NO_CV`, `CV_REQUIRED`, `CV_MISMATCH`, `UNKNOWN_CV`, `SCHEMA` below `cv`), and
  adx answers it as the refusal of the call, with the commands of the hints, such as `oriko init`
  for `NO_CV`. An empty list would refuse `--block awards` with `NOT_IN_LIST` and answer
  `oriko show --block` with no value
  proposal: a source can answer the issues that keep it from listing, which adx answers as the
  refusal of the layer of the lists
  kind: workaround
  golden: no difference
  closed: adx decision 101 (adx 0103ea0), a source gets `refuse` as a handler does and returns
  `refuse(...issues)`, a promise of the guide ("Options and their values"); `blockChoices` returns
  it, and the thrown `Refused` of oriko is gone. The answer takes the kind of its first issue;
  every issue the source raises (`NO_CV`, `CV_REQUIRED`, `CV_MISMATCH`, `UNKNOWN_CV`, `SCHEMA`) is
  of kind fix, as the thrown refusal was, so no answer changes: `oriko show --block --home
  …/empty` is `NO_CV`, kind fix, command `oriko init --home …/empty`, and `oriko show --block
  awards --home …/h` with two CVs `CV_REQUIRED` at `cv`, command `oriko show --block awards --home
  …/h --cv` (measured)
- W37 cv/list.ts:65
  gap: a stored file read through a root answers adx's refusals, which end the call (guide "Reading
  a file")
  call: `oriko cvs` with `cvs/badjson.json` holding `{`, and with `cvs/sealed.json` of mode 000
  today: the list goes on and shows the CV with `fits: false` and `issues: ["INVALID_JSON"]`, the
  sealed one with `["PATH_REFUSED"]`
  now: the list goes on and shows `issues: ["STORED_INVALID"]` and `["SYSTEM_REFUSED"]`: the list
  takes a refusal of adx of the read of one CV as that CV's codes, with `$try`; any other error is a
  bug and ends the call. A folder, a pipe or a link at `cvs/NAME.json` is left out of the list (W6).
  Since adx 20bf3d9 (decision 92) the list names them, and the same `$try` shows each with
  `issues: ["NOT_A_FILE"]` (W6, closed; measured)
  proposal: a read of a stored file can answer its refusal as a value, so a list can name a broken
  file and go on
  kind: workaround
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5), as W33: `cvs` has no field, so it reads each CV at the data folder,
  `cvFile(name, home)`: `oriko cvs --home …/h` shows sealed with `issues: ["SYSTEM_REFUSED"]`
  (measured)
- W38 cv/init.ts:41
  gap: a write follows a link at its target to a file inside the root and writes through it, or
  writes nothing when that file holds the same bytes; and a write with `replace: false` refuses any
  other thing at its target with `ALREADY_EXISTS` or `NOT_A_FILE` at no field (guide "Files the call
  names"; adx `files/paths.ts`, `linkedFile`)
  call: `oriko init --cv linked --json '{"language":"de","firstName":"Erika","lastName":"Muster","role":"Entwicklerin"}'`,
  where `cvs/linked.json` is a link to `cvs/jane.json`; the same for a link that leads nowhere, a
  link out of the data folder and a folder at `cvs/NAME.json`, each also with `--dry-run`
  today: `CV_EXISTS` at `cv` for all four, since the old list of CVs saw every name in `cvs/`
  now: `TARGET_NOT_A_FILE` at `cv`, kind fix, "cvs/linked.json is a link to another file, which the
  write would change", from `targetIssue` of `core/home.ts`. Without it a link to a file with the
  bytes of the new CV answers `unchanged: true`, and no CV of that name exists (measured). A link
  that leads nowhere and a link out of the data folder are adx's `ALREADY_EXISTS` at no field,
  "cvs/nowhere.json exists and holds other bytes", hint "pick another name"; a folder adx's
  `NOT_A_FILE` at no field. init takes no `--replace`, so no form of the call replaces any of them,
  and the target of a link stays as it was. The placeholder needs no such check (W39)
  proposal: a link at the target of a write is replaced, as the guide says, or the answer names the
  real file the write changed; a write refused for what stands at its target stands at the field
  that names the target
  kind: workaround
  golden: no difference
  same gap as: W17
  closed: adx decision 92 (adx 20bf3d9), `CV_EXISTS` at `cv` for all four, with and without
  `--dry-run`, "The data directory already holds a CV linked", since the list of CVs names every
  entry of `cvs/`: the answer of the old program; the target of a link stays byte-equal (measured)
- W39 cv/init.ts:44
  gap: a root is a folder of the person; the files a package ships lie in none (proto/oriko README
  "Two files of the package lie in no root")
  call: `oriko init --cv erika --json '{"language":"de","firstName":"Erika","lastName":"Muster","role":"Entwicklerin"}'`
  today: oriko's own code reads `assets/placeholder.png` with node:fs and writes it as
  `cvs/erika.png` beside the CV, for every CV
  now: oriko's own code reads `assets/placeholder.png` with node:fs, and `files.write` stages it as
  `placeholder.png` of the data folder only when `exists` says nothing stands there; every new CV
  names it (decision 70). Whatever stands at `placeholder.png` is kept, with no check that it is a
  picture: a link to `cvs/jane.json` there is kept and named by the new CV, nothing is written
  through it, and `oriko build --cv erika --out x.docx` answers `PHOTO_UNREADABLE` at
  `cv.person.photo` later (measured). A link that leads nowhere is `ALREADY_EXISTS`, a link out of
  the data folder `PATH_OUTSIDE`, a folder `NOT_A_FILE`, each at no field, and init writes neither
  file. Since adx 20bf3d9 (decision 92) init reads a `placeholder.png` that stands there, so every
  entry there that is no regular file, the link to `cvs/jane.json` included, is refused before
  either file is written; W62 says what holds
  proposal: a tool can declare a read-only root for the files it ships
  kind: kept own code
  golden: no difference
  same gap as: W11
  open: as W11, the source of a root for the files of the package is held for the person
  (coordinator, 2026-11-29); `assets/placeholder.png` stays read with node:fs
  closed: adx decision 96 (adx 91224dc): init reads `placeholder.png` through the root `assets`, as
  "placeholder photo", at the root `assets`, with the photo byte limit, only when the data folder
  has none
  closed: adx decision 96 (adx 7675650): a missing `placeholder.png` of the package is
  `FILE_NOT_FOUND` at `assets`, kind bug, exit 2, "The placeholder photo gone/placeholder.png is
  not in the root assets", with the hint of W11, and init writes neither file (review B1;
  tests/api/run.api.spec.ts)
- W40 cv/show.ts:38
  gap: one source answers both the list of an option given without a value and the check of a
  value the call gives (guide "Options and their values")
  call: `oriko show --profile acme --cv` with the CVs `erika` and `jane` stored
  today: the values `["jane"]`, only the CV the profile names
  now: every stored CV, `erika` and `jane`; `--cv erika --profile acme` is `NOT_IN_LIST` at
  `profile` (W42)
  proposal: a source can answer the list of an option apart from the check of a value
  kind: loss
  golden: no difference
  same gap as: W5
  open: as W5, a taken loss of rule 13: `oriko show --profile acme --cv --home …/h` lists erika
  and jane. With `profileOfCvChoices` gone (W42), `oriko show --cv erika --profile acme --home
  …/h` is `CV_MISMATCH` at `cv` again, with the command `oriko show --profile acme --home …/h
  --cv`, where it was `NOT_IN_LIST` at `profile` (measured)
- W41 core/issues.ts:160
  gap: a public `Issue` of adx shows its `code`, its `path` and `command()` only; its message and
  hint stay inside adx (adx `dist/core/issue.d.ts`), and an issue takes its path when it is made
  call: `oriko cv update --cv jane --json '{"pages":1}'`, whose answer lists under `layout` what no
  longer fits; and `oriko plan --profile acme` on a CV whose role the profile makes too long
  today: the check and the page plan answer issues with code, path, message and hint as data
  now: the same: `core/check.ts` and `core/place.ts` answer issues of their own, which
  `core/issues.data.ts` makes, and `raised`, `turnedEach` and `issueAt` of `core/issues.ts` turn each
  into an issue of adx once its field is known. Issues of adx could not fill `layout` of a
  successful answer, which holds code, path, message and hint as data (decision D10), and `fileOf`
  of `core/place.ts` needs the code and the path of each issue in the CV alone before it decides
  whether the issue stands below `cv` or `profile`
  proposal: an issue of a tool can be read back as data, its code, path, message and hint, and be
  placed below a field after it is made
  kind: workaround
  golden: no difference
  closed: adx decision 102 (adx 369879b), adx exports `atField` and `issueAnswer`. `core/check.ts` and
  `core/place.ts` raise issues of adx, at their place in the stored file below `FILE` of
  `core/issues.ts`, and the caller places each through `placedIn`, which calls `atField`:
  `below(file, found)` for the field that names the file, or a field an edit or `profile set`
  picks. `layout` of an edit answer is `issueAnswer` of
  each issue, and `fileOf` of `core/place.ts` reads the code and the path of the issue itself.
  `core/issues.data.ts`, `read/issues.data.ts`, `core/errors.ts`, `raised`, `turnedEach`,
  `issueAt` and the table of codes are gone. Kept: `schemaIssues`, since only `check()` raises
  `SCHEMA` (W1), and `placedEach`, which keeps a list of issues a list of at least one. W82 logs
  the one hint `layout` now holds
- W42 core/sources.ts:30
  gap: a step of a hint carries each value checked alone against its source, beside the other
  fields of the refused call, not the carried values together as one call of the target (adx
  `values/accepts.ts`, decision 79)
  call: `oriko profile set --profile acme --json '{"cv":"erika","blocks":{"nobody":{}}}'`, with or
  without `--replace`, and `oriko profile set --profile acme --cv erika --order nobody --replace
  --dry-run`, where the CVs erika and jane are stored and `profiles/acme.json` holds
  `{"cv":"jane"}`
  today: before the migration `UNKNOWN_BLOCK` named `oriko show --cv erika --block`, the CV of the
  input; on adx with `show.step().carry('cv', 'profile')` alone it named `oriko show --cv erika
  --profile acme --block`, which answers `CV_MISMATCH`
  now: `oriko show --cv erika --block`, which lists the blocks of erika: the source of `--profile`
  in `show` lists, beside a `--cv`, only the profiles of that CV and those that name none, so the
  step leaves acme out. The cost: `oriko show --cv erika --profile acme` is `NOT_IN_LIST` at
  `profile`, with the command `oriko show --cv erika --profile`, where it was `CV_MISMATCH` at
  `cv`, and `oriko show --cv erika --profile` lists erika's profiles and those that name no CV,
  where it listed all
  proposal: the values a step carries are checked together as one call of the target, so a pair of
  values the target refuses stays out of the step
  kind: workaround
  golden: no difference
  closed: adx decision 101 (adx 0103ea0), a step checks the values it carries together as one call
  of its target and leaves out the one that does not fit: `profileOfCvChoices` is gone, and `show`
  takes `profileChoices`. `oriko profile set --profile acme --json
  '{"cv":"erika","blocks":{"nobody":{}}}' --home …/h` and `oriko profile set --profile acme --cv
  erika --order nobody --replace --dry-run --home …/h`, where `profiles/acme.json` holds
  `{"cv":"jane"}`, name `oriko show --cv erika --home …/h --block`; the cost is gone: `oriko show
  --cv erika --profile --home …/h` lists acme and bad, every profile, and `oriko show --cv erika
  --profile acme` is `CV_MISMATCH` at `cv` (measured)
- W43 cv/init.ts:46
  gap: adx answers a system error of a write as `SYSTEM_REFUSED`, kind ask, at no field, whatever
  the error (guide "Files the call names", "A full disk")
  call: `oriko init --cv erika --json '{"language":"de","firstName":"Erika","lastName":"Muster","role":"Entwicklerin"}'`,
  where `cvs` of the data folder is a folder of mode 555
  today: `PATH_REFUSED` at `home`, kind fix (measured by the reviewer on 8a15349)
  now: `SYSTEM_REFUSED`, kind ask, no path, "open of …/cvs/.<uuid>.adx-tmp failed with EACCES",
  state "Nothing was changed. The temporary files were removed."; `placeholder.png` is not written
  either. The same call with `--dry-run` answers the plan, exit 0, since a dry run stages no file
  proposal: a system error on a path the input names stands at that field, and its kind follows who
  can solve it: a missing right for the caller, a full disk for the person
  kind: loss
  golden: no difference
  same gap as: W15
  closed: adx decision 93 (adx b2894e5): the same call with `--home` of mode 555 is `SYSTEM_REFUSED` at `cv`
  (tests/api/run.api.spec.ts). The kind ask stays a taken loss: decision 94 keeps every
  error at a stored file `SYSTEM_REFUSED`, and its message stays as adx builds it (93)
- W44 cv/show.ts:46
  gap: adx answers a system error of a read as `SYSTEM_REFUSED`, kind ask, at no field, whatever the
  error (guide "Reading a file", "Errors you did not map")
  call: `oriko show --cv sealed`, where `cvs/sealed.json` has mode 000
  today: `PATH_REFUSED` at `cv`, kind fix (measured by the reviewer on 8a15349)
  now: `SYSTEM_REFUSED`, kind ask, no path, "open of …/cvs/sealed.json failed with EACCES"; the same
  for `oriko show --cv sealed --block`, from the source of `--block`
  proposal: a system error on a path the input names stands at that field, and its kind follows who
  can solve it: a missing right for the caller, a full disk for the person
  kind: loss
  golden: no difference
  same gap as: W15
  closed: adx decision 93 (adx b2894e5): `oriko show --cv sealed --home …/h` is `SYSTEM_REFUSED` at `cv`, "open of
  …/h/cvs/sealed.json failed with EACCES", command `oriko show --home …/h --cv` (measured).
  The kind ask stays a taken loss: decision 94 keeps every
  error at a stored file `SYSTEM_REFUSED`, and its message stays as adx builds it (93)
- W45 read/documents.schema.ts:19
  gap: adx reads a file only inside a root and talks only to a server the tool declares (guide
  "Reading a file", "Wrapping a remote API"; proto/oriko README "`read` reads what adx cannot", adx
  TODO #6)
  call: `oriko read --posting ~/Downloads/job.pdf --profile acme`, and `oriko read --posting
  https://jobs.example/1 --profile acme`
  today: oriko's own code reads the file anywhere on the disk, up to 10,000,000 bytes, a regular
  file only, and downloads the address over https on port 443 to a public address, with at most 5
  redirects, 20 seconds and the listed encodings; a relative path starts at the working directory
  of the call
  now: the same, by the same code: `readBounded` of `core/files.ts` with `FILE_LIMITS.readBytes`,
  and `download` of `read/web.ts` through `NODE_WEB`, with every check of today; a relative path
  starts at the working directory of the process (W24)
  proposal: an allow-list of the folders the person opens, and a remote for an address the person
  names, which keeps the checks of the address at every redirect
  kind: kept own code
  golden: call 2
  same gap as: W19
  open: a source of `read` is a path or an https address in one field. A `z.union` with `inFile`
  makes the field JSON only, with no option (measured on adx 9de3e5c), so the file part waits
  with the remote of adx decision 99 (coordinator, 2026-11-29, variant B); `readBounded` stays
  open: adx decision 99 (adx 369879b) closes the download. A source that is an address is read
  through the public remote `web` of `read/sources.ts`, `remote('web', { as: 'the web', public:
  true, redirects: 5, seconds: 20, bytes: 10_000_000 })`, with `web.get(address, 'bytes', { at
  })`; `read/web.ts`, `read/address.ts`, `NODE_WEB` and `pipedBytes` are gone, and W76 to W80
  log what adx's read answers otherwise than oriko's did. The file part stays open: one field
  takes a path or an address, and adx has no field for that (a `z.union` with `inFile` goes in
  through `--json` only, measured on 369879b), so `readBounded` still reads a file at any path,
  now from `read/files.ts`, its one caller's folder. The line of `read/sources.ts` that tells a
  path from an address is the one place that does. adx `TODO.md` #27, "a field takes a path or
  an address", closes it (coordinator, 2026-11-30, variant C)
  closed: adx dc9509d (adx `TODO.md` #27): `--posting`, `--notes` and `--resume` are
  `inFile([here, files], { label, remote: web })`, labelled `posting`, `note` and `old CV`, so adx
  reads a file and an address alike and the handler reads either with `bytes(limit)`. A file lies
  in the working directory or below `~` or `--files`; adx follows the links on the way into a root
  and none below it, as for `photo set` (W19, W73); a path outside both roots is `PATH_OUTSIDE`
  (measured, tests/api/run.api.spec.ts).
  `read/files.ts`, `readBounded` and the line of `read/sources.ts` that told a path from an
  address are gone
- W46 read/documents.schema.ts:19
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet")
  call: `oriko read --resume missing.pdf`, `oriko read --resume <folder>`, `oriko read --resume
  huge.txt` with 10,000,001 bytes, `oriko read --posting http://example.com/job --profile globex`,
  `oriko read` alone, and a download whose name does not resolve or whose server answers 503
  today: `FILE_NOT_FOUND`, `NOT_A_FILE`, `INPUT_TOO_LARGE` and `URL_NOT_ALLOWED` at the option of
  the source, `MISSING_INPUT` at `posting`, kind fix; `NETWORK_FAILED` and `SERVER_BUSY`, kind retry
  now: `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE`, `SOURCE_TOO_LARGE`, `ADDRESS_NOT_ALLOWED`,
  `NOTHING_TO_READ`, `DOWNLOAD_FAILED` and `SITE_BUSY`, with the same paths, messages and kinds (D21);
  `read/web.ts` and `read/sources.text.ts` keep their issues of today, and `turned` of `read/sources.ts`
  turns each by its code into the code of `read/issues.ts`. `MISSING_OPTION` for `--posting`
  without `--profile`, `PATH_REFUSED`, `PRIVATE_ADDRESS` and the other codes adx does not own keep
  their names (measured: adx starts with `MISSING_OPTION` and `PATH_REFUSED` declared, and refuses
  the seven others with `DECLARATION`); `PATH_REFUSED`, which `photo set` raises too, moves to
  `core/issues.ts`
  proposal: a tool can raise one of adx's codes for a file the tool's own code read, at the field
  that named the file
  kind: loss
  golden: calls 111, 116 and 117 change their code
  same gap as: W2
  open: since adx decision 94 (adx 9de3e5c) adx owns `PATH_REFUSED`, so oriko's code of that name
  is `SOURCE_REFUSED` (W72); the other renamed codes wait for decisions 96 and 99 (W19, W45)
  open: adx decision 99 (adx 369879b) reads the address and raises its own codes at the field of
  the source, `URL_NOT_ALLOWED`, `NETWORK_FAILED`, `SERVER_BUSY`, `REMOTE_REFUSED` and
  `ACCESS_REFUSED`, so `ADDRESS_NOT_ALLOWED`, `PRIVATE_ADDRESS`, `DOWNLOAD_FAILED`, `SITE_BUSY`,
  `HTTP_STATUS`, `TOO_MANY_REDIRECTS` and `ENCODING_NOT_ALLOWED` are gone, and the table
  `TURNED` of `read/sources.ts` with them (golden calls 2, 111 and 112; W76 to W79). The codes
  of a file stay, raised by `read/files.ts`: `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE`,
  `SOURCE_TOO_LARGE` and `SOURCE_REFUSED` (W72), with the messages and hints they had (golden
  call 116 is the same), and so does `NOTHING_TO_READ`, a check of the command. adx `TODO.md`
  #27 closes the codes of a file, with W45
  closed: adx dc9509d (W45): adx reads every source and raises its own codes at the place of the
  value, such as `notes.1`: `FILE_NOT_FOUND`, `NOT_A_FILE`, `INPUT_TOO_LARGE` and `PATH_REFUSED`,
  each kind fix (measured). `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE` and `SOURCE_REFUSED` are
  gone; golden call 116 answers `FILE_NOT_FOUND`, "The old CV missing.pdf is not in the root
  here", hint "Name a file that exists". `SOURCE_TOO_LARGE` stays for the two limits adx does not
  check, a Word file that unpacks past 5,000,000 bytes and notes that would grow past 10,000,000
  bytes, and so does `NOTHING_TO_READ`
- W47 read/issues.ts:50
  gap: a code has one fixed hint, declared once with `code()` (guide "Refusing bad input with a
  hint"; proto/oriko README "A code has one hint")
  call: `oriko read --posting https://nowhere.example/ --profile acme`, a download that stops
  midway, `oriko read --resume broken.pdf`, and `oriko read --resume bomb.docx` that unpacks to more
  than 5,000,000 bytes
  today: `NETWORK_FAILED` has three hints, one for a name that does not resolve, one for a failed
  request and one for a body that stops; `DOCUMENT_UNREADABLE` names the kind of the document in
  its hint, or says "Save the page and pass the file" for a body it cannot unpack;
  `INPUT_TOO_LARGE` names the limit, 10,000,000 or 5,000,000 bytes, in its hint
  now: `DOWNLOAD_FAILED` has one hint that joins the three, `DOCUMENT_UNREADABLE` one for both
  cases, and `SOURCE_TOO_LARGE` a hint without a number; each message still names what differs,
  such as "The name … could not be resolved" or "The input is larger than 5000000 bytes"
  proposal: an issue can carry a hint of its own beside the hint its code declares, from values the
  issue holds, as a tool raises it
  kind: workaround
  golden: no difference
  same gap as: W29
  open: since adx 369879b (decision 99) `DOWNLOAD_FAILED` is gone: a failed download is adx's
  `NETWORK_FAILED`, with adx's one hint "Call again in a minute" (W77). Since adx c372ad0 a body
  that does not unpack is adx's `NETWORK_FAILED` too (W79), so `DOCUMENT_UNREADABLE` covers a
  broken PDF or Word file only (`read/sources.text.ts:45`). What stays is `SOURCE_TOO_LARGE`, one hint
  without a number for two limits, 10,000,000 bytes of a file and 5,000,000 bytes of a Word file
  once unpacked: taken: decision 102, one code keeps one hint; a split of the code is oriko's, and
  oriko `TODO.md` #32 tracks it (the person, 2026-11-30)
  open: since adx dc9509d a file past 10,000,000 bytes is adx's `INPUT_TOO_LARGE` (W46), so the
  two limits of `SOURCE_TOO_LARGE` are the 5,000,000 bytes of a Word file once unpacked and the
  10,000,000 bytes the notes of a CV may grow to
- W48 read/documents.ts:98
  gap: adx cannot promise that a dry run sends nothing when the tool's own code sends, and the test
  kit can stand in only for a declared remote (proto/oriko README "`read` reads what adx cannot",
  guide "Testing your tool")
  call: `oriko read --posting https://jobs.example/1 --profile globex --dry-run`
  today: the dry run downloads the page, as the real run does, and writes nothing
  now: the same; a test replaces the two calls of `NODE_WEB` in `read/web.ts` with `mock.method` of
  `node:test` and counts the requests, and `conformance` with the program could not stand in for
  the network
  proposal: a remote for an address the person names, whose requests the test kit fakes and counts
  on a dry run, as it does for a declared server
  kind: kept own code
  golden: no difference
  closed: adx decision 99 (adx 369879b), the download goes through the remote `web`, which the tool
  lists, so the test kit stands in for it: `fake(web, { 'GET https://jobs.example/1': PAGE })`
  and `reply(302, undefined, { location })` in tests/api/run.api.spec.ts; the `mock.method` on
  `NODE_WEB` and tests/utils/web.ts are gone, and under the kit a request without a fake goes
  nowhere. Measured: a dry run of `oriko read --posting https://jobs.example/1 --profile acme`
  sends one GET of the page, as the real run does, and writes nothing; through a redirect it
  sends one GET per hop. `conformance` with the tool and a fake of `web` passes "dry runs" with
  no note. The kit refuses a fake of a public remote for a program it starts (W81)
- W49 read/documents.ts:81
  gap: the test kit can give a probe no file outside every root, and its probe of `--replace`
  fails an effect whose example stages no `files.write` (guide "Testing your tool", "`--replace`")
  call: `conformance(t, oriko, { seed })`, which probes `oriko read`
  today: no conformance; the old shell has no example
  now: the example names the posting of the package
  `examples/showcase/go-e-senior-backend/posting.md`, relative to the repository's root, for the
  profile `acme` of the seed, so a probe stores a posting in its scratch folder. An example with
  `--resume`, which stores nothing, fails the probe "--replace" (measured: "its plan stages no
  files.write, so --replace guards nothing"). It passes only while the process of the test runs in
  the repository's root
  proposal: the samples of the test kit can name files a probe finds at a plain path, and the probe
  of `--replace` takes an effect that stages a write for some input of its own
  kind: workaround
  golden: no difference
  same gap as: W23
  open: adx decision 104 (adx 9de3e5c) is taken, but the example still names
  `examples/showcase/go-e-senior-backend/posting.md`, since `read` reads no root yet (W45)
  open: nothing changes on adx 369879b. `read` still reads its file with oriko's own code (W45),
  which resolves a relative path against the working directory of the process, so no seed of
  `here` can hold the file of the example: it still names
  `examples/showcase/go-e-senior-backend/posting.md`, and `conformance` passes while the test
  runs in the repository's root. Measured: with `fakes: [fake(web, {})]` the tool passes all 15
  probes there. adx `TODO.md` #27 closes it, with W45
  closed: adx dc9509d (W45): `read` takes its file through the root `here`, so the posting of the
  example lies in the seed of `here`, which tests/api/conformance.api.spec.ts fills; the probes of
  the tool pass with the process of the test outside the repository's root too (measured)
- W50 read/documents.ts:108
  gap: a write follows a link at its target to a file inside the root and writes through it, while
  the guide says a link at the target is replaced (guide "Files the call names"; adx
  `files/paths.ts`, `linkedFile`)
  call: `oriko read --posting job.txt --profile linked`, where `profiles/linked.posting.md` is a link
  to `../cvs/jane.json`, and `oriko read --notes a.md --cv jane`, where `cvs/jane.notes.md` is a link
  to `jane.json`; the same with `--replace`, with a link that leads nowhere, a link out of the data
  folder and a folder at the target
  today: a posting at a link to a stored file or out of the data folder is `POSTING_EXISTS`, and
  with `--replace` the link is replaced by the posting; a link that leads nowhere is replaced
  without `--replace`. Notes at any link are written as a new file that holds the text of the
  link's target and the new notes, the target stays as it was. A folder is `NOT_A_FILE` at `home`
  (measured on 705000f)
  now: a link to a stored file is `TARGET_NOT_A_FILE` at `profile` or `cv`, kind fix, with and
  without `--replace`, from `targetIssue` of `core/home.ts`, before anything is staged, so the
  posting of the same call is not written either. A link that leads nowhere is adx's
  `ALREADY_EXISTS` at no field for a posting and for first notes, and `--replace` replaces it; a
  posting at a link out of the data folder the same, and its target stays as it was; notes at a
  link out of the data folder are adx's `PATH_OUTSIDE` at no field, a check adx adds; a folder is
  adx's `NOT_A_FILE` at no field (measured)
  proposal: a link at the target of a write is replaced, as the guide says, or the answer names the
  real file the write changed
  kind: workaround
  golden: no difference
  same gap as: W17
  closed: adx decision 92 (adx 20bf3d9), a posting at any link, to a stored file, nowhere or out
  of the data folder, is adx's `ALREADY_EXISTS`, kind fix, no path, "profiles/linked.posting.md is
  a link", and `--replace` replaces the link itself, mode 600, while `cvs/jane.json` stays
  byte-equal; notes at any link are adx's `NOT_A_FILE` at no field, "cvs/jane.notes.md is a link,
  not a regular file", since `files.update` at a link is `NOT_A_FILE` (decision 92), and the
  posting of the same call is not written; a folder at the posting stays adx's `NOT_A_FILE` at no
  field (measured)
- W51 core/sources.ts:15
  gap: one source answers both the list of an option given without a value and the check of a
  value the call gives (guide "Options and their values")
  call: `oriko read --profile acme --cv` with the CVs `erika` and `jane` stored
  today: the values `["jane"]`, only the CV the profile names
  now: every stored CV, `erika` and `jane`; `--cv erika --profile acme --notes a.md` is
  `CV_MISMATCH` at `cv`, as today
  proposal: a source can answer the list of an option apart from the check of a value
  kind: loss
  golden: no difference
  same gap as: W5
  open: as W5, a taken loss of rule 13; `oriko read --profile acme --cv` lists every stored CV
- W52 read/documents.ts:159
  gap: `--replace` is refused with `UNKNOWN_OPTION` on a call whose plan stages no `files.write`,
  and `files.update` takes none (guide "A command that changes something")
  call: `oriko read --resume old.docx --replace`, and `oriko read --notes a.md --cv jane --replace`
  where `cvs/jane.notes.md` holds notes
  today: both run; `--replace` changes nothing for them
  now: `UNKNOWN_OPTION` at `replace`, "--replace is no option of a call whose plan writes no file"
  proposal: a command that stages a write for some input takes `--replace` on every call, and the
  answer says that nothing was replaced
  kind: loss
  golden: no difference
  open: taken: decision 103, `--replace` on a call that stages no write stays refused (rule 15)
- W53 read/documents.ts:159
  gap: a stored file read through a root answers adx's refusals, which stand at no field (guide
  "Reading a file")
  call: `oriko read --notes a.md --cv jane`, where `cvs/jane.notes.md` holds 10,000,001 bytes, and
  the same where it holds bytes that are no UTF-8 text, such as `old \xff\xfe notes`
  today: `INPUT_TOO_LARGE` at `home`, kind fix, "The input is larger than 10000000 bytes"; the notes
  that are no UTF-8 text are appended to, the old bytes rewritten with replacement characters
  (U+FFFD), `written: true` (measured on 705000f)
  now: `STORED_INVALID`, kind ask, no path, "cvs/jane.notes.md holds more than 10000000 bytes", or
  "cvs/jane.notes.md holds bytes that are no UTF-8 text", from `files.update`, and the file stays as
  it was (measured); notes that would grow past the limit with the new sections are
  `SOURCE_TOO_LARGE` at `notes`, kind fix, as today with its new name. The byte limit
  `FILE_LIMITS.readBytes` stays
  proposal: the issue of a stored file stands at the field of the call that names the file
  kind: loss
  golden: no difference
  same gap as: W2
  closed: adx decision 93 (adx b2894e5): `oriko read --notes …/a.md --cv jane --home …/h` with notes of 10,000,001
  bytes is `STORED_INVALID`, kind ask, at `cv`, "The notes file cvs/jane.notes.md holds more than
  10000000 bytes" (measured). The byte limit stays
- W54 read/sources.ts:78
  gap: a tool cannot raise a code adx owns (proto/oriko README "What does not fit yet")
  call: `oriko read --resume old.docx`, where the read of `old.docx` fails with a system error
  outside the list of `core/files.ts` that the caller fixes, such as EIO
  today: `SYSTEM_REFUSED` at `resume`, kind ask, "old.docx: The system refused …/old.docx: EIO"
  now: `turned` of `read/sources.ts` throws the system error on with `failed`: `SYSTEM_REFUSED`, kind
  ask, no path, "open of …/old.docx failed with EIO", adx's hint, and the message no longer names
  the option. Read in adx `core/refused.unmapped.ts` and in `read/sources.ts`, not measured: no test
  can make a read fail with EIO
  proposal: a tool can raise one of adx's codes for a file the tool's own code read, at the field
  that named the file
  kind: loss
  golden: no difference
  same gap as: W2
  open: since adx 369879b `readBounded` of `read/files.ts` throws the system error on itself, with
  the same `failed`; the answer is the same (read in `read/files.ts`, not measured). adx `TODO.md`
  #27 closes it, with W45
  closed: adx dc9509d (W45): adx reads the file through a path field, so a system error outside
  the list of 94 is `SYSTEM_REFUSED` at the place of the value, kind ask (93), as for `photo set`
  (W21). Read in adx `files/handle.ts` and in `read/sources.ts`, not measured: no test can
  make a read fail with EIO
- W55 cli/oriko.ts:65
  gap: the tool called alone, a group alone and `schema` take `--output` and no other option, so
  a root's option cannot move the folder they read; only the root's variable can (guide "Next
  steps", "Moving the directory")
  call: `oriko --home ~/cv-data`, `oriko block --home ~/cv-data`, and `oriko schema --home
  ~/cv-data`
  today: the start of that data folder: its CVs, its profiles and the first steps, each with
  `--home ~/cv-data`; the group's actions; the schema; `--home` was an option of every call
  now: `oriko --home ~/cv-data` is `OPTION_BEFORE_COMMAND` at `home`, hint "Put the command words
  first, then the options", and `UNKNOWN_COMMAND` for the folder, read as a command word. The
  command of the issue, `oriko`, reads the default data folder and not the one the call named, and
  the hint, adx's own text, does not fit a call that names no command. `oriko block --home …` is
  `OPTION_BEFORE_COMMAND` at `home` and `UNKNOWN_COMMAND` with the command `oriko block`, and
  `oriko schema --home …` is `UNKNOWN_OPTION` at `home`. `ORIKO_HOME=~/cv-data oriko` answers the first steps of that folder,
  each with `--home`; CONTRIBUTING.md, docs/cli.md and the skill name the variable for the three
  forms
  proposal: the tool called alone, a group alone and the schema take the options of the roots, as
  every command does; a refusal of an option on a call without a command names a command that
  keeps the root the call named
  kind: workaround
  golden: no difference
  closed: adx decision 98 (adx 0103ea0), the tool called alone takes the option of a root:
  `oriko --home …/h` is exit 0 with the first steps `oriko profiles --home …/h` and `oriko read
  --home …/h`, and `oriko --home …/empty` names `oriko read --home …/empty` and `oriko init --home
  …/empty`. A group alone and `schema` keep refusing it, as 98 decides, since their answer is the
  same in every folder: `oriko block --home …/h` is one `UNKNOWN_OPTION` at `home`, "--home changes
  nothing here: oriko block answers the same in every directory, so leave it out (its value was
  …/h)", command `oriko block`, and `oriko schema --home …/h` the same with `oriko schema`; the
  folder is no longer read as a command word, and `oriko --home …/h plan` is one
  `OPTION_BEFORE_COMMAND` at `home` with the command `oriko schema plan` (measured). docs/cli.md
  and the skill name `--home` for `oriko` alone; `--version` and `--help` beside it stay refused
  (W67)
- W56 cli/oriko.ts:38
  gap: a command adx names puts every value in single quotes for the shell, and leaves a character
  that does not show as itself in the line as it is, the folder of a root too (guide "Commands adx
  names", "Known limits": a value can change the look of the text form)
  call: `oriko photo set --file=bidi<U+202E>evil --profile nobody`, the same with a zero-width
  space in the file name; and `oriko cvs` with `ORIKO_HOME` or `--home` naming a folder whose name
  holds a line break or ESC, such as `…/line<LF>break` and `…/esc<ESC>x`
  today: the command writes such a character as escaped bytes, `$'bidi\xe2\x80\xaeevil'` and
  `--home $'…/line\x0abreak'`, so the command stays one visible line that bash, zsh and ksh read
  back
  now: `oriko photo set --file 'bidi<U+202E>evil' --profile`: after U+202E the rest of the line
  renders reversed, and a zero-width character hides a name that differs from the one the line
  shows. A line break, a tab or a control character in a field is refused with `SCHEMA` before any
  command is named, but the folder of the root is no field: the JSON step `oriko show --cv jane
  --home '…/line<LF>break'` holds the raw line break, `…/esc<ESC>x` the raw ESC, inside the quotes,
  and `--output text` shows them escaped as `\u{a}` and `\u{1b}`, which is no command that runs as
  shown (measured). Every value stands in single quotes, so its bytes always run as that one
  argument and nothing else; the loss is that a reader can be misled by what the line shows
  proposal: a named command writes a value with a character that does not show as itself, the
  folder of a root included, in an escaped form every common shell reads back, such as `$'…'` with
  the bytes, in the JSON answer and in the text form alike
  kind: loss
  golden: no difference
  closed: adx decision 100 (adx 390fe26), a command adx names writes a character as itself only
  when it shows, and every other one as its bytes in `$'...'`, each byte as `\` and three octal
  digits, the folder of a root included: `oriko photo set --file=bidi<U+202E>evil --profile nobody
  --home …/h` is `NOT_IN_LIST` at `profile` with the command `oriko photo set --file
  $'bidi\342\200\256evil' --home …/h --profile`, and with a zero-width space `$'zero\342\200\213width'`;
  `oriko cvs --home …/line<LF>break` names `oriko show --cv jane --home $'…/line\012break'`, and
  `ORIKO_HOME=…/esc<ESC>x oriko cvs --output text` prints `--home $'…/esc\033x'` in its `Next:`
  block; no answer holds the raw character (measured). bash reads each back as the one argument.
  U+2800 stays as itself (W68)
- W57 tests/api/conformance.api.spec.ts:41
  gap: the test kit can give a probe of a program no file outside every root: it starts the
  program in a fresh, empty working directory and copies only the seed into the data folder, and
  its samples hold no files for the working directory (adx `kit/program.ts`, guide "Testing
  your tool")
  call: `conformance(t, ['node', 'bin/oriko.ts'], { seed, skillFile: '.claude/skills/oriko/SKILL.md' })`
  today: no conformance; the old shell has no example
  now: measured in a test outside the repository: 13 of the 15 probes of the program pass, "agent
  skill" among them; "raw JSON input" and "dry runs" fail, since the examples of `read` and `photo set` name
  `examples/showcase/go-e-senior-backend/posting.md` and `assets/placeholder.png`, which the
  working directory of the probe lacks (`SOURCE_NOT_FOUND` and `NO_PICTURE`, "There is no file
  …/adx-run-…/work/assets/placeholder.png"), so the program is not checked by the kit. The tool is,
  with the same samples, in the process of the test in the repository's root (D24)
  proposal: the samples of the test kit can name files a probe finds at a plain path, such as a
  folder copied in as the working directory of each probe, for the tool and for the program alike
  kind: loss
  golden: no difference
  same gap as: W23
  open: adx decision 104 (adx 9de3e5c) is taken; the program is still not probed, since the
  example of `read` resolves its file against the working directory of the process (W49). The
  example of `photo set` names `me.png` of a seed of `here` since W23 closed
  open: measured on adx 369879b with `seed: { home, here }`: 13 of the 15 probes of the program
  pass. "raw JSON input" and "dry runs" fail on the example of `read` alone, `SOURCE_NOT_FOUND`,
  "There is no file …/adx-run-…/work/examples/showcase/go-e-senior-backend/posting.md": `read`
  reads its file with oriko's own code, against the working directory of the process (W45,
  W49), and the kit starts the program in a fresh one. So the program is still not probed in
  the suite. adx `TODO.md` #27 closes the file part, with W45; the probe of the program then
  still meets W81: the kit refuses for a program it starts the public fake `fake(web, {})` that
  the tool's own conformance runs with (W49), and no adx `TODO.md` item covers that
  closed: oriko probes the program, tests/api/conformance.api.spec.ts:41. The test copies
  `examples/showcase/go-e-senior-backend/posting.md` into the seed of `here`, and the kit copies
  that seed into the working directory it starts the program in, so the example of `read` finds
  its file there. Measured on adx 81379b8 without a fake of `web`: all 15 probes of the program
  pass, none fails; "dry runs" notes "no recorder for "web"", so it counts no send (W81). Without
  the posting in the seed, "raw JSON input" and "dry runs" fail with `SOURCE_NOT_FOUND`. The
  probe of the program takes 80 to 100 s, the tool's 2 s
- W58 core/home.ts:21
  gap: a root takes a name and a place, and no text of its own: `schema` names its variable and
  its option, and the option of every command says "the directory of the root home" (adx
  `dist/files/roots.d.ts`, `root(name, from)`; guide "Where the directory lies")
  call: `oriko schema`
  today: the option `home` says "the data folder with cvs/NAME.json and profiles/NAME.json;
  ~/.oriko when left out"
  now: the root `home` with `ORIKO_HOME` and `--home`, and `--home` "the directory of the root home,
  in place of ORIKO_HOME"; what the data folder holds and where it lies by default stand in the
  skill, the README and docs/cli.md, and in no answer of oriko
  proposal: a root takes a text that says what the folder holds, which `schema` and the option of
  every command show, with the place it lies at by default
  kind: loss
  golden: call 2 and the options of calls 4 to 27
  same gap as: W4
  closed: adx decision 97 (adx b2894e5), `oriko schema` names under `roots` home with `does`
  "holds the CVs, profiles and photos" and `place` `~/.oriko`, and work with "takes the documents
  build writes" and "the working directory" (golden call 2). The option `--home` of each command
  keeps adx's text "the directory of the root home, in place of ORIKO_HOME", since 97 shows `does` in
  `schema` alone
- W59 cli/oriko.ts:74
  gap: `root.list()` answers regular files only, and a folder of a root that is no folder counts as
  empty (adx `files/handle.ts:13`, guide "A command that changes something")
  call: `ORIKO_HOME=…/flat oriko`, where `cvs` of the data folder is a regular file
  today: `oriko --home …/flat` is `PATH_REFUSED` at `home`, kind fix, "The system refused
  …/flat/cvs: ENOTDIR" (measured on 7294215)
  now: exit 0 with the first steps of an empty data folder, `oriko read` that needs `resume` and
  `oriko init`; `oriko init --cv erika … --home …/flat` then is adx's `NOT_A_DIRECTORY` at no field,
  "cvs/erika.json goes through cvs, which is a file, not a directory", so the step it names cannot write there
  (measured)
  proposal: `list()` answers a link whose target is a regular file inside the root, and a folder
  of a root that is no folder is refused instead of counted as empty
  kind: loss
  golden: no difference
  same gap as: W6
  closed: adx decision 92 (adx 20bf3d9), `ORIKO_HOME=…/flat oriko`, `oriko cvs --home …/flat`,
  `oriko show --home …/flat` and `oriko init … --home …/flat` are `NOT_A_DIRECTORY`, kind fix, no
  path, "cvs is a file, not a directory", where the start answered exit 0 (measured); the issue
  stands at the root with decision 97
- W60 cli/oriko.ts:74
  gap: adx answers a system error of a read as `SYSTEM_REFUSED`, kind ask, at no field, whatever the
  error (guide "Reading a file", "Errors you did not map")
  call: `ORIKO_HOME=…/sealed oriko`, where `cvs` of the data folder has mode 000
  today: `oriko --home …/sealed` is `PATH_REFUSED` at `home`, kind fix, "The system refused
  …/sealed/cvs: EACCES" (measured on 7294215)
  now: `SYSTEM_REFUSED`, kind ask, no path, "scandir of …/sealed/cvs failed with EACCES", state "The
  call stopped at an error; what it changed before is not known.", although the start writes
  nothing (measured)
  proposal: a system error on a path the input names stands at that field, and its kind follows who
  can solve it: a missing right for the caller, a full disk for the person
  kind: loss
  golden: no difference
  same gap as: W15, as W44 for the read of a stored file
  closed: adx decision 93 (adx b2894e5), a system error of the folder of a list stands at the root:
  `ORIKO_HOME=…/locked oriko` with `cvs` of mode 000 is `SYSTEM_REFUSED` at `home`, "scandir of
  …/locked/cvs failed with EACCES", state "Nothing was changed." (measured). The kind ask stays a taken loss: decision 94 keeps every
  error at a stored file `SYSTEM_REFUSED`, and its message stays as adx builds it (93)

- W61 cli/build.schema.ts:26
  gap: adx follows no link at any part of a path below a root (adx decision 92, D31), so a link
  to a folder on the way of a path field is no folder
  call: `oriko build --out latest/cv.docx`, where `latest` is a link to the folder `reports` of the
  working directory
  today: before adx 20bf3d9 the file was written into `reports/` and answered as `latest/cv.docx`
  (W17); the old program wrote it there too
  now: `NOT_A_DIRECTORY` at `out`, kind fix, "latest/cv.docx goes through latest, which is a link, not
  a directory", and nothing is written; `--out reports/cv.docx` writes it (measured)
  proposal: none; decision 92 states that it is stricter for a folder that holds links
  kind: loss
  golden: no difference
  same gap as: W17
  open: taken: decision 92, adx follows no link below a root
- W62 cv/init.ts:42
  gap: `exists` of adx is true for every entry that stands at its place, a link and a folder too,
  and a read follows no link (adx decision 92, D31)
  call: `oriko init --cv erika --json '{"language":"de","firstName":"Erika","lastName":"Muster","role":"Entwicklerin"}'`,
  where `placeholder.png` of the data folder is a link out of it, a link that leads nowhere, a
  folder, or a link to a picture inside it, each also with `--dry-run`
  today: before adx 20bf3d9 init refused the first three with `PATH_OUTSIDE`, `ALREADY_EXISTS` and
  `NOT_A_FILE` at no field and wrote neither file, and kept the link inside, which build read
  through; the placeholder of the package lies in no root, which W39 logs
  now: init reads a `placeholder.png` that stands there through adx, with the byte limit of a
  photo, before it stages anything: all four are adx's `NOT_A_FILE`, kind fix, no path,
  "placeholder.png is a link, not a regular file" (or "a directory"), and init writes neither the CV
  nor the photo; a regular file there is kept and named, as before (measured). What is lost is the
  link to a picture inside the data folder, which no read follows now, as for every photo (W65)
  proposal: none; decision 92 states that it is stricter for a data folder that holds links
  kind: loss
  golden: no difference
  open: taken: decision 92, adx follows no link below a root
- W63 core/home.ts:49
  gap: `root.list()` of adx names every entry with the suffix, whatever it is (adx decision 92),
  so the names of the CVs and of the profiles hold entries oriko cannot read
  call: `oriko plan` on a data folder with the CV `jane` and a link, a folder or a pipe at
  `cvs/NAME.json`, and `oriko profiles` there with a profile that names no CV
  today: before adx 20bf3d9 the entry was left out (W6), so `jane` was the only CV and was taken
  without `--cv`
  now: `CV_REQUIRED` at `cv`, "The data directory holds several CVs and the call names none", and
  `oriko profiles` lists the profile without a CV with `issues: ["CV_REQUIRED"]`; `--cv` lists the
  entry beside `jane`, and `--cv NAME` of it is `NOT_A_FILE` (measured). An entry no command can
  read counts as a CV until the person removes it. The next steps lose `--cv` with it: `oriko cvs`
  names `oriko show` with `needs: ["cv"]`, where the old program named `oriko show --cv jane-doe`
  (measured; the old program by the review of the coordinator). `oriko read --notes a.md --cv
  NAME` for such an entry is `NOT_A_FILE` and writes no notes, as `plan --cv NAME` is
  proposal: none; decision 92 states that it is stricter for a data folder that holds links
  kind: loss
  golden: no difference
  same gap as: W6
  open: taken: decision 92, `root.list()` names every entry with the suffix, whatever it is

- W64 core/home.ts:49
  gap: adx follows no link at any part of a path below a root (adx decision 92, D31), so a link
  where a folder of a root must be is no folder
  call: `oriko profile set --profile globex --cv jane-doe`, where `profiles` of the data folder is
  a link to its folder `store`; `ORIKO_HOME=… oriko` there; and `oriko cvs`, where `cvs` is a link
  to `store`
  today: before adx 20bf3d9 the write went through the link: `store/globex.json` was written, exit
  0 (measured by the review of the coordinator on the old program)
  now: `NOT_A_DIRECTORY`, kind fix, no path, "profiles is a link, not a directory", for `profile set` and
  for `oriko` alone, and "cvs is a link, not a directory" for `oriko cvs` (measured): every command
  of such a data folder is refused
  proposal: none; decision 92 states that it is stricter for a data folder that holds links
  kind: loss
  golden: no difference
  same gap as: W61
  open: taken: decision 92, adx follows no link below a root
- W65 cli/build.ts:158
  gap: a read of adx follows no link (adx decision 92), so a photo that is a link is no file
  call: `oriko build --out photo.docx --dry-run`, where the CV names `cvs/jane-doe.png` and that is
  a link to `../store/jane.png` inside the data folder
  today: before adx 20bf3d9 the build read the photo through the link, exit 0 (measured by the
  review of the coordinator on the old program)
  now: `NOT_A_FILE`, kind fix, no path, "cvs/jane-doe.png is a link, not a regular file"; the same
  for a link out of the data folder, and "is a special file" for a pipe (measured)
  proposal: none; decision 92 states that it is stricter for a data folder that holds links
  kind: loss
  golden: no difference
  same gap as: W62
  open: taken: decision 92, adx follows no link below a root
- W66 cli/build.schema.ts:26
  gap: a write answers its file as the call named it, cleaned, not as the disk keeps it (guide
  "Files the call names"); a file system that folds case finds a file of another spelling
  call: `oriko build --style terminal --out CASE.docx` in a working directory that holds
  `case.docx`, on APFS
  today: not measured on the old program; W17 logged only the case of a link
  now: exit 0, `file: "CASE.docx"`, `replaces: true`, and the folder then holds `case.docx` alone
  (measured): the answer names a spelling the disk does not keep
  proposal: a write answers the real place of its file inside the root, as the disk spells it,
  beside the path the call gave
  kind: loss
  golden: no difference
  same gap as: W17
  open: no decision or adx `TODO.md` item covers it; the person decides at the end
- W67 cli/oriko.ts:65
  gap: the tool called alone takes the option of a root (adx decision 98), so its answer depends
  on the folder, but a step a refusal names for the tool alone carries no moved folder (decision
  13 carries it into every other named command); and `--version` and `--help` are read as one
  token on their own: beside any other option they need a command (adx `tool/call.version.ts:21`,
  worker report of adx decision 98, N4)
  call: `oriko --home …/h --version`, `oriko --home …/h --help`, `oriko paint --home …/h` and
  `oriko --home …/h --color`
  today: on adx 20bf3d9 `oriko --home …/h --version` and `oriko --home …/h --color` are
  `OPTION_BEFORE_COMMAND` at `home`, "--home stands before the command", and `UNKNOWN_COMMAND` with
  the folder read as a command, "oriko has no command …/h", command `oriko`; no issue stands at
  `version` or `color`. `oriko paint --home …/h` is `UNKNOWN_COMMAND` with the command `oriko`.
  Before 98 the command `oriko` without the folder was the only one that could run (measured on
  bc5d88f)
  now: `oriko --home …/h --version` is `OPTION_BEFORE_COMMAND` at `version`, kind fix, "--version
  needs a command, and oriko names none", and the same at `help` and at `color` ("--color needs a
  command, and oriko names none"); `oriko paint --home …/h` is `UNKNOWN_COMMAND`, kind fix, no
  path, "oriko has no command paint". Each names the command `oriko`, which drops `--home`: run as
  named, it reads the default data folder and names its steps there. `oriko --version` alone is
  exit 0 with `"0.1.0"` (measured)
  proposal: a step a refusal names for the tool called alone carries the folder the call moved, as
  every other named command does; the fix is in adx, as a follow-up of decision 98, and oriko takes
  it in a later package. `--version` and `--help` beside the option of a root stay for adx
  `TODO.md`
  kind: loss
  golden: no difference
  same gap as: W55
  closed: the follow-up of adx decision 98 (adx 390fe26), a step adx names for the tool alone
  keeps each folder the call moved, and `--version` beside the option of a root is one
  `UNKNOWN_OPTION`: `oriko paint --home …/h` and `ORIKO_HOME=…/h oriko paint` are
  `UNKNOWN_COMMAND`, "oriko has no command paint", command `oriko --home …/h`; `oriko --home …/h
  --color` and `--help` are `OPTION_BEFORE_COMMAND` at `color` and `help`, command `oriko --home
  …/h`, since `--help` needs a command on the tool alone; `oriko --home …/h --version` is one
  `UNKNOWN_OPTION` at `home`, "--home changes nothing here: oriko --version answers the same in
  every directory, so leave it out (its value was …/h)", command `oriko --version`. A folder that
  fails names no step to the tool alone: `oriko paint --home …/missing` is `UNKNOWN_COMMAND` and
  `ROOT_NOT_FOUND`, both without a command, and `oriko paint --home …/h --home …/missing` is
  `UNKNOWN_COMMAND` and `REPEATED_OPTION`. A step to a group names no folder: `oriko block paint
  --home …/h` names `oriko block` (all measured)
- W68 cli/oriko.ts:39
  gap: a command adx names writes U+2800 BRAILLE PATTERN BLANK as itself, since it is a symbol
  that shows by its Unicode category, yet a terminal draws it blank (adx decision 100, guide
  "Known limits")
  call: `oriko photo set --file=blank<U+2800>name --profile nobody`
  today: the old shell wrote it as escaped bytes, since `UNSAFE_CHAR` of honeyglass/utils counts
  it as a character that does not show
  now: `NOT_IN_LIST` at `profile` with the command `oriko photo set --file 'blank<U+2800>name'
  --home … --profile`, the character raw inside the quotes, where a reader sees a space (measured).
  The value runs as that one argument, so the loss is what a reader sees, not what runs
  proposal: none; the person decided that U+2800 stands as itself, since no property closes it
  kind: loss
  golden: no difference
  same gap as: W56
  open: a taken limit; adx b2894e5 names U+2800 among its known limits (decision 100, guide
  "Known limits"). Measured again: the command is `oriko photo set --file 'blank<U+2800>name'
  --home …/h --profile`
- W69 cli/oriko.ts:38
  gap: a command adx names writes a character as itself only when it is a letter, a decimal
  digit, a mark of punctuation, a symbol or the plain space (adx decision 100), so a combining
  mark (`\p{M}`) and a number other than a decimal digit (`\p{Nl}`, `\p{No}`) go as bytes, though
  a terminal shows them
  call: `oriko photo set --file=Ju<U+0308>rgen.png --profile nobody`, the name decomposed as
  macOS tools often write it, and `oriko photo set --file=हिन्दी½.png --profile nobody`
  today: the old shell wrote both raw inside the quotes, since `UNSAFE_CHAR` of honeyglass/utils
  counts `\p{M}` and every `\p{N}` as showing; on adx 0103ea0 the command is `oriko photo set
  --file 'Jürgen.png' --home …/h --profile` and `oriko photo set --file 'हिन्दी½.png' --home …/h
  --profile`
  now: `NOT_IN_LIST` at `profile` with the command `oriko photo set --file $'Ju\314\210rgen.png'
  --home …/h --profile`, and `oriko photo set --file
  $'ह\340\244\277न\340\245\215द\340\245\200\302\275.png' --home …/h --profile`: every vowel sign and
  virama of Devanagari and the `½` stand as octal bytes (measured). bash reads each back as the one
  argument, so the loss is what a reader sees, not what runs
  proposal: none yet; whether adx counts a combining mark and every number as showing goes to the
  person
  kind: loss
  golden: no difference
  same gap as: W56
  closed: variant B of adx decision 100 (adx 5d5251d, in b2894e5), the person's ruling: a
  combining mark and every number show. `oriko photo set --file=Ju<U+0308>rgen.png --profile nobody
  --home …/h` names `--file 'Jürgen.png'`, and `--file=हिन्दी½.png` names `--file 'हिन्दी½.png'`,
  each raw inside the quotes, as the old shell had them (measured)
- W70 core/load.ts:65
  gap: `at` takes a top field or a root (adx decision 93), so the CV a profile names stands at
  `cv`, a field the call left out, and decision 101 attaches the list of that field
  call: `oriko plan --profile p --home …/bad`, where `profiles/p.json` names the CV `bad` and
  `cvs/bad.json` holds `{`
  today: on adx 390fe26 `STORED_INVALID`, kind ask, no path, "cvs/bad.json holds no JSON"
  now: `STORED_INVALID` at `cv`, "The CV cvs/bad.json holds no JSON", command `oriko plan --profile
  p --home …/bad --cv`; that list names bad and jane, and `--cv jane` beside the profile is
  `CV_MISMATCH` (measured). oriko places the CV at `cv` for every command, as adx's sketch
  https://github.com/honeyglass/adx/blob/bcf7b60/proto/oriko/core/home.ts does
  proposal: the coordinator decides between (a) `cv` as now, and (b) `profile` for a CV that only
  the profile names: the step then lists the profiles, and another profile can name another CV
  kind: loss
  golden: no difference
  same gap as: W2
  closed: coordinator 2026-11-29, variant (b), by the wording of adx decision 93 (adx b2894e5): a
  CV the call names with `--cv`, or the only one, stands at `cv`; a CV only the profile names
  stands at `profile` (`cvField` of `core/load.ts`, in `checked`, `shownCv` and the notes of
  `read`). `oriko plan --profile p --home …/bad` is `STORED_INVALID` at `profile`, "The CV
  cvs/bad.json holds no JSON", command `oriko plan --home …/bad --profile`, which lists the
  profiles; with `--cv bad` it stands at `cv`. The same cause in `show --profile p` (at
  `profile`), in the notes of `read --notes … --profile q` where q names jane and
  `cvs/jane.notes.md` is a link (`NOT_A_FILE` at `profile`, at `cv` with `--cv jane`), and in the
  photo of that CV, `build --profile q --out q.docx --dry-run` (`FILE_NOT_FOUND` at `profile`)
  (all measured; tests/api/run.api.spec.ts). `photo set` reads no CV a profile names. Golden: no
  difference. An issue inside such a CV, such as `SCHEMA`, `PHOTO_UNREADABLE` or a page issue,
  stays below `cv`, by oriko's rule in `fileOf` that a path leads to a value in the file its first
  part names; only the refusal of the file itself (93) moves to `profile` (coordinator,
  2026-11-29)

- W71 cli/build.schema.ts:26
  gap: adx sorts a system error at a path the caller chose by a list of its own (adx decision 94):
  EACCES, EPERM, ENOENT, ENOTDIR and EROFS are `PATH_REFUSED`, kind fix; oriko's own list in
  `core/files.ts` also counts ELOOP, ENAMETOOLONG, EISDIR and EEXIST, which adx answers as
  `SYSTEM_REFUSED`, kind ask
  call: `oriko build --out NAME`, where the system answers one of the four codes adx's list leaves out
  today: the old program answered each of them `PATH_REFUSED` at `out`, kind fix
  now: at `--out`, the one path field, adx refuses each of these cases before the system answers,
  each kind fix: a name of 300 bytes is `SCHEMA` at `out` ("holds a name of more than 255
  bytes"), a link loop on the way `NOT_A_DIRECTORY` at `out`, a folder at `--out` `NOT_A_FILE` at
  `out` (measured on adx 9de3e5c). A system error with one of the four codes that adx did not
  foresee would be `SYSTEM_REFUSED`, kind ask. `photo set` and `read` keep oriko's own list
  through `readBounded` (W19, W45)
  proposal: none; decision 94 fixes its list as a definition from POSIX
  kind: loss
  golden: no difference
  same gap as: W15
  open: since adx 369879b the list stands in `read/files.ts`, with `readBounded`; `read` alone
  keeps it, until adx `TODO.md` #27 (W45)
  open: since adx dc9509d `read` reads its files through adx too (W45), so the list of 94 sorts the
  system errors of every path of oriko, and oriko keeps no list of its own
- W72 read/documents.schema.ts:19
  gap: adx owns `PATH_REFUSED` since decision 94 and refuses a tool that declares a code of that
  name (`DECLARATION`, "the tool makes the code PATH_REFUSED, which is one of adx's own: rename
  it", measured on adx 9de3e5c, for every call), and a tool cannot raise a code adx owns (95)
  call: `oriko read --posting locked.md --profile acme`, where the system refuses to open
  `locked.md`, and `oriko photo set --file locked.png`
  today: `PATH_REFUSED` at the option of the source, kind fix (W46 kept the name, which adx did
  not own then)
  now: `SOURCE_REFUSED` at the field of the source, with the same kind, hint, message and path
  (the person's choice, 2026-11-29, in the pattern of `SOURCE_NOT_FOUND`); `read/sources.ts`
  turns the issue of `core/files.ts` into it. It serves the sources of `read` until decision 99.
  On adx 9de3e5c `classic/images.ts` raised it too, so it stood in `core/issues.ts`, until `photo
  set` read through the root `files` and took adx's `PATH_REFUSED` (adx 91224dc)
  proposal: none; decision 95 keeps adx's codes adx's
  kind: loss
  golden: call 2 lists `SOURCE_REFUSED` in place of oriko's `PATH_REFUSED`
  same gap as: W46
  open: since adx 91224dc (decision 96) `photo set` reads through the roots `here` and `files` and
  raises adx's `PATH_REFUSED`; `SOURCE_REFUSED` serves the sources of `read` alone, until 99, so
  it moved to `read/issues.ts`
  open: nothing changes on adx 369879b: a file source of `read` is still read by oriko's own code
  (W45), so `SOURCE_REFUSED` stays, raised by `read/files.ts`, where `readBounded` and the list
  of system errors moved from `core/files.ts`. adx `TODO.md` #27 closes it, with W45 and W46
  closed: adx dc9509d (W45): adx reads the file of a source, so a file the system refuses to open
  is adx's `PATH_REFUSED` at the place of the value, kind fix (measured: `oriko read --posting
  locked.md --profile acme`, tests/api/run.api.spec.ts); `SOURCE_REFUSED` is gone from `codes`
- W73 classic/photo.schema.ts:12
  gap: a path field follows a link only on the way into its root (adx decision 96), and a read
  follows no link below it (92)
  call: `oriko photo set --file linked.png --profile acme`, where `linked.png` of the working
  directory is a link to a picture, and `--file dirlink/x.png`, where `dirlink` is a link to a
  folder
  today: before adx 91224dc `readBounded` opened the path as the system does, through every link, and
  stored the picture
  now: `NOT_A_FILE` at `file`, "The photo linked.png is a link, not a regular file", and
  `NOT_A_DIRECTORY` at `file`, "The photo dirlink/x.png goes through dirlink, which is a link, not a
  directory", each kind fix (the tests "photo set stores the picture as a square PNG for a CV, or for
  one profile" and "photo set reads a picture below the home directory or --files, and nothing
  outside both" of tests/api/run.api.spec.ts). The person passes the real path
  proposal: none; decision 96 states that links are followed only on the way into the root
  kind: loss
  golden: no difference
  same gap as: W65
  open: taken: decision 96, a path field follows a link only on the way into its root
- W74 pdf/convert.ts:51
  gap: adx runs no program and links no folder of a root into its run (decisions 105 and 106,
  gap 7 7f, not built), so the fonts the package ships reach LibreOffice past the root `assets`
  call: `oriko build --out cv.pdf`
  today: `fontEnv` writes the absolute path of `assets/fonts` into `fonts.conf`, and LibreOffice
  reads the fonts there
  now: the same, by oriko's own code, `FONTS = join(import.meta.dirname, '..', 'assets', 'fonts')`;
  the root `assets` (adx 91224dc) holds the folder, but adx hands a handler no path of a root
  proposal: decision 105 with gap 7f: `soffice.run({ put: { fonts: assets.dir('fonts') } })`, so
  adx links the folder into the run and `fonts.conf` names it relative
  kind: kept own code
  golden: no difference
  same gap as: W10, W11
  closed: adx decision 105 (adx aa213bc): `put: { fonts: assets.dir('fonts') }` links the folder
  of the root `assets` into the run, and `fonts.conf` names it relative,
  `<dir prefix="cwd">fonts</dir>`; `FONTS` and `fontEnv` are gone, and the handler holds no path
  of a root. A second case of the same cause: LibreOffice's own fonts, whose folder oriko found
  from `realpath(soffice)` and wrote into `fonts.conf`. oriko no longer names that folder:
  LibreOffice adds its own font folder to fontconfig itself, so no `soffice.dir` is linked in
  (measured on macOS by the review and the coordinator: without it the six tests of
  `convert.api.spec.ts` pass and the PDF of go-e embeds the same fonts at the same size; Linux not
  measured). A link would refuse every PDF of a LibreOffice without that folder beside its
  program, `CONVERSION_FAILED`, where fontconfig skipped a missing folder. Measured: the six
  tests of `tests/api/convert.api.spec.ts` run the real LibreOffice through `run` and match the PDFs
  of Google Docs, and the first of them fails with `fonts` taken out of `put`.
  The root `assets` says it holds the fonts too (golden call 2)
- W75 core/home.ts:33
  gap: a root from envDir takes its option on every command, and adx checks the folder of every
  root at the start of every call (adx decisions 13, 28 and 97)
  call: `oriko cvs --home …/h --files …/nowhere`, and any command with `ORIKO_FILES` at a folder
  that is not there
  today: before adx 91224dc oriko had no root `files`, so no command read the variable
  now: `ROOT_NOT_FOUND` at `files`, kind ask, for every command, also those that read no file of
  `files`, such as `cvs`: "--files names …/nowhere, and no directory is there", and the same with
  "ORIKO_FILES names …" (measured), so a stale `ORIKO_FILES` in the shell refuses all 24
  commands. `oriko --home …/h --files …/x` carries `--files …/x` into its first steps, `read`
  and `init` (measured), though `read` reads no file of `files` yet (W45)
  proposal: adx checks a root only where a call uses it, or a command names the roots it uses
  kind: loss
  golden: no difference
  open: no decision or adx `TODO.md` item covers it; the person decides at the end
- W76 read/sources.ts:78
  gap: every address a public remote refuses is `URL_NOT_ALLOWED`, with the one hint of that code
  (adx decision 99)
  call: `oriko read --posting http://example.com/job --profile globex`, `oriko read --posting
  https://127.0.0.1/job --profile globex`, an address with a port or a user, and a redirect to
  such an address
  today: `ADDRESS_NOT_ALLOWED`, "…: The address "http://example.com/job" uses no https", hint
  "Pass an https:// address without a port, a user or a password, or save the page and pass the
  file"; `PRIVATE_ADDRESS`, "…: 127.0.0.1 leads to no public address", hint "oriko loads only
  from the public internet; save the page and pass the file"
  now: `URL_NOT_ALLOWED` for both, kind fix, at the option of the source: "http://example.com/job
  is no https address", "https://127.0.0.1/job is no public address", "… names a port other than
  443", "… holds a user or a password", and for a redirect "GET https://jobs.example/plain of the
  web: the address a redirect led on to is no https address: 'http://ats.example/job'" (measured).
  The hint is adx's for every remote, "Give a value that names one item, and an http or https
  address for the server": it names http, which a public remote does not read, and no longer
  says to save the page and pass the file
  proposal: a public remote gets a hint of its own for a refused address, or `URL_NOT_ALLOWED`
  one that fits both forms of a remote
  kind: loss
  golden: calls 111 and 112
  same gap as: W46
  open: decision 99 keeps the one code `URL_NOT_ALLOWED`; for its hint, which names http,
  no decision or adx `TODO.md` item covers it; the person decides at the end
- W77 read/sources.ts:78
  gap: adx sorts the answer of a server by its own table (guide "Errors you did not map"), and
  tries a read again on its own (adx decision 41)
  call: `oriko read --posting https://jobs.example/gone --profile acme`, whose server answers
  404, and the same for 403, 500, 503 and a server that is not reached
  today: 429 and every status from 500 on were `SITE_BUSY`, kind retry, hint "Call again later";
  any other status outside 2xx `HTTP_STATUS`, kind fix, hint "Check the address, or save the
  page and pass the file"; no answer `DOWNLOAD_FAILED`, kind retry, with a hint that names the
  20 seconds; one try, no more
  now: 429 and 503 are `SERVER_BUSY`, and no answer is `NETWORK_FAILED`, kind retry, hint "Call
  again in a minute", after adx tried again up to three times, 0.2, 0.4 and 0.8 seconds apart,
  four tries in all; 408, 502 and 504 are `SERVER_BUSY` too, after one try (adx
  `remote/limits.ts`, `RETRY_STATUSES`). 401 and 403 are `ACCESS_REFUSED`, kind ask; every other
  status, a 404 and a 500 too, is `REMOTE_REFUSED`, kind ask, hint "Ask the person: the server
  refused the request" (measured for 403, 404, 429, 500 and 503). A wrong address of a page is no
  longer the agent's to fix: kind ask stops it. The kind of an answer is the kind of its first
  issue, so a refused address that comes first makes the whole answer kind ask beside issues of
  kind fix: `oriko read --profile acme --posting https://jobs.example/gone --notes missing.md`
  answers kind ask, `REMOTE_REFUSED` at `posting` and `SOURCE_NOT_FOUND` at `notes` (measured),
  where both were kind fix. The message is adx's, "GET https://jobs.example/gone of the web: the
  server answered 404 after 0.0 seconds and said '…'", with what the server said, quoted
  (decision 100). `seconds: 20` holds for one try with its redirects, so a 429, a 503 or no answer
  can take four tries of 20 seconds, where a download took 20 at most
  proposal: a tool can give a status of a public read a kind of its own, as `on` does for a
  server remote
  kind: loss
  golden: calls 2 and 11
  same gap as: W47
  open: no decision or adx `TODO.md` item covers it; the person decides at the end
- W78 read/sources.ts:26
  gap: one redirect too many and an answer past `bytes` are `REMOTE_REFUSED` of a public remote
  (adx decision 99), which has kind ask
  call: `oriko read --posting https://jobs.example/hop0 --profile acme`, which leads on six
  times, and `oriko read --posting https://jobs.example/big --profile acme`, whose page holds
  10,000,001 bytes
  today: `TOO_MANY_REDIRECTS`, kind fix, hint "Open it in a browser and pass the address it ends
  at, or save the page and pass the file"; `SOURCE_TOO_LARGE`, kind fix, as for a file
  now: `REMOTE_REFUSED`, kind ask, at the option of the source, "GET https://jobs.example/hop0 of
  the web led on more than 5 times after 0.0 seconds, led on to 'https://jobs.example/hop5'", and
  "GET https://jobs.example/big of the web answered more than 10000000 bytes after 0.0 seconds"
  (measured); a file of that size is `SOURCE_TOO_LARGE`, kind fix, so the same limit has two
  kinds
  proposal: none; decision 99 names `REMOTE_REFUSED` for both and adds no code
  kind: loss
  golden: no difference
  same gap as: W77
  open: taken: decision 99, more redirects than `redirects` is `REMOTE_REFUSED`, and no new code is
  added for them or for an answer past `bytes`
- W79 read/sources.ts:26
  gap: an answer in an encoding adx does not read is `REMOTE_REFUSED`, which has kind ask and one
  hint (adx decision 99), and a body that does not unpack is a failed read, tried again
  call: a download whose server names a content encoding outside gzip, x-gzip, deflate, br and
  `identity`, or sends a body that does not unpack
  today: `ENCODING_NOT_ALLOWED`, kind fix, "The server sent the body as "x-unknown"", hint "Save
  the page and pass the file"; a body that does not unpack `DOCUMENT_UNREADABLE`, kind fix
  now: on adx c372ad0 an answer in such an encoding, a list of several too, is `REMOTE_REFUSED`,
  kind ask, at the option of the source, refused at the headers before any byte of the body and
  not tried again, with a message of the form "GET https://jobs.example/1 of the web answered
  in an encoding adx does not read after 0.0 seconds: 'zstd'" and the hint of the code, "Ask
  the person: the server refused the request". An
  answer that can hold no body (204, 304, `content-length: 0`) is empty whatever its encoding.
  A body that does not unpack is adx's `NETWORK_FAILED`, kind retry, tried again. What stays a
  loss: kind ask where it was fix, and the hint no longer says to save the page and pass the
  file. Read in adx `node/network.ts` and `remote/exchange.ts`, and tested there
  (tests/api/remote.api.spec.ts, tests/api/network.api.spec.ts); not measured in oriko, since a
  fake of the kit passes by the network: `reply(200, text, { 'content-encoding': 'zstd' })`
  answers the text (measured, W81). oriko's code does nothing of its own with the refusal: it
  stands at the field `at` names and takes the path of a 404 through `issuesOf`
  proposal: none; which encodings a remote reads is adx's
  kind: loss
  golden: no difference
  same gap as: W77
  open: adx cbb83f5 and c372ad0 close two parts that were logged here on adx 369879b. The bytes of
  an unlisted encoding were read as they came, so oriko answered `UNSUPPORTED_KIND` or their
  text; they are refused now, as above. And adx sent no `user-agent`, where oriko sent
  `user-agent: oriko`; every request now sends `user-agent: oriko/0.1.0`, the name and the
  version of `tool()` in `cli/oriko.ts`, in the product form of RFC 9110. adx c372ad0 takes a
  version only as a token of RFC 9110, which `0.1.0` is
- W80 read/issues.ts:33
  gap: adx's message of an address names the source in adx's words, and a code of the tool
  cannot take them over (adx decision 99)
  call: `oriko read --notes a.md --notes missing.md --resume http://jobs.example/1`
  today: every issue of a source read "<source>: <what is wrong>", whatever raised it
  now: the same for oriko's own codes, of a file and of a document, such as "missing.md: There is
  no file <path>/missing.md" and "scan.pdf: The document behind --posting holds no text, such as
  a scan"; an issue of adx names the address in adx's form, "http://jobs.example/1 is no https
  address" or "GET https://… of the web: …", so one answer holds two forms. Both stand at the
  option of their source (measured; the test "read refuses with every issue of every input, and
  then stores nothing"). adx names an address as its parser writes it, not as typed:
  `https://0x7f.1/x#part` answers "https://127.0.0.1/x is no public address", the fragment gone
  (measured), where oriko quoted the source as the call gave it
  proposal: none
  kind: loss
  golden: no difference
  same gap as: W76
  open: taken: decision 99, a message of a remote names the whole address in adx's form
- W81 tests/api/conformance.api.spec.ts:37
  gap: a fake of a public remote answers by the text of an address: the kit resolves no name,
  answers a status and a body only, and refuses such a fake for a program it starts (adx guide
  "Testing your tool"; adx decision 99, a known limit)
  call: `conformance(t, ['node', 'bin/oriko.ts'], { seed, skillFile, fakes: [fake(web, {})] })`,
  and a test of a name that resolves to a private address or of a server that is not reached
  today: tests/api/web.api.spec.ts gave the download a resolver and pages of its own, and tested
  a name that leads to 10.0.0.5, a connection that fails, a body that never ends and a gzip bomb
  now: with the tool the fake counts the sends of a dry run. The samples of a program with such
  a fake are refused, `URL_NOT_ALLOWED` (measured), so a probe of the program could count no
  send; the program is not probed, for its example (W57). oriko tests what a fake can show: an
  http address, a literal private address, a redirect to http, 404 and 503
  (tests/api/run.api.spec.ts). A fake passes by the network, so it shows neither the refusal of
  an encoding nor the `user-agent` a request sends (W79). The lookup of a name, `NETWORK_FAILED`, the byte limit of a body
  that streams and a body that unpacks without end are adx's code and adx's tests;
  tests/api/web.api.spec.ts is gone with the code it tested
  proposal: the kit serves a public fake to a program it starts, and a fake can refuse to answer
  kind: loss
  golden: no difference
  same gap as: W57
  open: no decision or adx `TODO.md` item covers it; the person decides at the end
  open: since W57 closed, the program is probed without the fake of `web`, so its probe of "dry
  runs" counts no send ("no recorder for "web""); the tool's probe counts them
- W82 core/place.ts:131
  gap: a code has one fixed hint, and `issueAnswer` answers the hint of the code (adx decision
  102: one code keeps one kind, one hint and one next step)
  call: `oriko cv update --cv jane --json '{"pages":1}'`, whose answer lists under `layout` what
  no longer fits
  today: `layout` held the issue as oriko's pure code made it, `PAGE_OVERFLOW` with the hint
  "Hide or shorten blocks of the left column, remove a page pin, or raise "pages""
  now: `layout` is `issueAnswer` of the issue: the same code, path `pages` and message, "These
  blocks of the left column land after page 1: campus, freelance, cedar", with the one hint of
  the code, "Hide or shorten blocks of that column, remove a page pin, or raise "pages""
  (measured; the test "an edit that overfills the pages is written, and names no step to
  build"). The message names the column. No other code of `layout` had a hint of its own
  proposal: an issue can carry a hint of its own beside the hint its code declares
  kind: loss
  golden: no difference
  same gap as: W29
  open: taken: decision 102, one code keeps one kind, one hint and one next step

- W83 core/place.ts:100
  gap: an issue of adx holds its path as a list (adx decision 102), so `fileOf` reads each key of
  a stored file as one part, where it split a path joined with dots
  call: `oriko plan --profile dotted --cv jane`, whose profile holds `{"blocks":{"a.b":{"hidden":
  true}}}`, and `oriko profile set --profile globex --json '{"cv":"jane","blocks":{"a.b":{"hidden":
  true}}}'`
  today: `UNKNOWN_BLOCK` at `cv.blocks.a.b`: the profile holds the key `a.b`, but `holds` split the
  path `blocks.a.b` at its dots, looked for `blocks`, `a` and `b`, found no such value in the
  profile and placed the issue in the CV
  now: `UNKNOWN_BLOCK` at `profile.blocks.a.b` for `plan`, and at `blocks.a.b` for `profile set`,
  in the file that holds the key (measured; the tests "plan refuses what the check and the page
  plan find, below the file that holds it" and "profile set refuses a profile that does not fit
  its CV, and stores nothing", which fail when `holds` splits the joined path again). A changed
  answer, and the new one is right (the coordinator, 2026-11-30); the path written with dots
  still reads as three keys, since adx writes every path so
  proposal: none
  kind: loss
  golden: no difference
  same gap as: W41
  open: taken: decision 102, an issue of adx holds its path as a list; the coordinator calls the new
  answer right
- W84 read/sources.ts:26
  gap: `schema` lists adx's limits, the highest a tool may set, and no limit of a remote the tool
  declares (adx's form: limits per tool)
  call: `oriko schema`
  today: `limits` named "server answer", at most 16777216 bytes, and "server time", at most 30000
  milliseconds, adx's own, though oriko's code read at most 10,000,000 bytes in 20 seconds
  now: the same two, while the remote `web` reads at most 10,000,000 bytes and 20 seconds a try;
  only "server redirects", at most 5, is the number `web` holds. An agent that reads `limits`
  reads the higher numbers; the texts of `--posting`, `--notes` and `--resume` name the remote's
  (golden calls 2 and 11). The test "read follows the redirects and reads the bytes the web
  allows, and refuses one more" pins 5 redirects and 10,000,000 bytes; the 20 seconds cannot be
  faked
  proposal: `schema` lists the limits of each remote a tool declares beside adx's highest
  kind: loss
  golden: no difference
  same gap as: W78
  open: no decision or adx `TODO.md` item covers it; the person decides at the end
- W85 pdf/convert.ts:24
  gap: adx writes the message of the code `missing` of a program (decisions 100 and 105); the tool
  gives the code, its kind and its hint
  call: `oriko build --out cv.pdf` with LibreOffice at none of its paths
  today: `NOT_INSTALLED` at `out`, kind ask, "A PDF needs LibreOffice, and it is not installed: on
  macOS brew install --cask libreoffice, on Debian or Ubuntu sudo apt install libreoffice, on
  Windows winget install TheDocumentFoundation.LibreOffice, or from
  https://www.libreoffice.org/download"
  now: `NOT_INSTALLED` at `out`, kind ask, "LibreOffice is not installed: no program lies at
  /Applications/LibreOffice.app/Contents/MacOS/soffice, /usr/bin/soffice, /usr/bin/libreoffice,
  /snap/bin/libreoffice, /opt/libreoffice/program/soffice" (measured with `fake(soffice,
  'missing')` in a test that was deleted after its run). The message is adx's; the commands moved
  to the hint of `NOT_INSTALLED` in `pdf/issues.ts`, without Windows (decision 91): "Ask the
  person to install LibreOffice (on macOS brew install --cask libreoffice, on Debian or Ubuntu
  sudo apt install libreoffice, or from https://www.libreoffice.org/download), then call again;
  without it, build a .docx and save it as PDF in Google Docs" (golden call 2)
  proposal: none
  kind: loss
  golden: call 2
  same gap as: W10
  open: taken: decisions 100 and 105, adx writes the message of `missing`; the tool gives the code,
  its kind and its hint
- W86 pdf/convert.ts:25
  gap: adx writes the messages of the codes `failed` and `timeout` of a program (decisions 100 and
  105), and raises `timeout` when it stops the program after `seconds`
  call: `oriko build --out cv.pdf` with LibreOffice failing, leaving no PDF, leaving a larger one
  than 20,000,000 bytes, or running past 120 seconds
  today: `CONVERSION_FAILED` at `out`, kind ask, "LibreOffice wrote no PDF: Error: Command failed:
  <soffice> -env:UserInstallation=file:///…/oriko-pdf-…/profile … /…/cv.docx", then the error
  output whole through `causeText` (W10); a timeout read the same, from the error `execFile` gave
  for its killed child; a PDF of any size was read back
  now: `CONVERSION_FAILED` at `out`, kind ask, the same hint, in adx's words: "LibreOffice ended
  with exit code 1 after 0.0 seconds and said 'Error: source file could not be loaded'", "…
  ended with exit code 0 after 0.0 seconds and left no file cv.pdf and said nothing", "… and
  left a file cv.pdf of more than 20000000 bytes and said nothing", and for a timeout
  "LibreOffice did not end within 120 seconds and was stopped and said nothing" (measured with
  `exit(1, …)`, `{}`, 20,000,001 bytes and `'timeout'` in a test that was deleted after its run).
  The quoted text is the last 20 lines, at most 2,000 characters, names a file of the run by its
  name and escapes a character that does not show (100). The timeout keeps `CONVERSION_FAILED`,
  since oriko gives that code as `timeout` too. A PDF larger than `PDF_LIMITS.pdfBytes` is new:
  adx requires `bytes`
  proposal: none
  kind: loss
  golden: no difference
  same gap as: W10
  open: taken: decisions 100 and 105, adx writes the messages of `failed` and `timeout`
- W87 pdf/convert.ts:91
  gap: the paths of a program are absolute POSIX paths, and adx looks nowhere else (decision 105);
  Windows is out of scope (decision 91)
  call: `oriko build --out cv.pdf`, and `oriko schema`
  today: `sofficePaths()` named the places of the system it ran on: on macOS the app bundle, on
  Linux four places, on Windows `LibreOffice\program\soffice.exe` below `PROGRAMFILES` and
  `PROGRAMFILES(X86)`
  now: one list of the five places of macOS and Linux on every system, which `schema` lists
  (golden call 2) and the message of `NOT_INSTALLED` names (W85); on macOS adx looks at the four
  places of Linux after the app bundle. One list, since CI compares the golden on Linux and it
  is recorded on macOS. Windows finds no LibreOffice: adx refuses a path of `PROGRAMFILES` at the
  start of every call, as no absolute POSIX path, so the list leaves Windows out
  proposal: none until adx covers Windows (adx `TODO.md` #12)
  kind: loss
  golden: call 2
  same gap as: W10
  open: taken: decision 91, Windows is out of scope for now; adx `TODO.md` #12, a Windows runner for
  adx, is the item the proposal waits for
- W88 pdf/convert.ts:39
  gap: adx makes the folder of a run only where the real temp folder holds the unreserved
  characters of RFC 3986 and `/` (decision 105), since a handler cannot encode a path it cannot
  read
  call: `oriko build --out cv.pdf` with `TMPDIR` at a folder whose path holds a space
  today: oriko made `oriko-pdf-…` there and wrote the profile with `pathToFileURL`, which encodes
  the space (by the code of 70fd288; not measured)
  now: `SYSTEM_REFUSED` at `out`, kind ask, "LibreOffice cannot run: the temp directory of the
  system lies at a path with a character adx does not write into an argument; set TMPDIR to a
  directory whose path holds only letters, digits, ., _, ~, - and /", with adx's hint "Ask the
  person to fix the file or the disk the message names" (measured through `bin/oriko.ts`). The
  temp folders of macOS and Linux as the system sets them fit
  proposal: none
  kind: loss
  golden: no difference
  same gap as: W10
  open: taken: decision 105, the folder of a run lies only in a temp folder of unreserved characters
- W89 pdf/convert.ts:54
  gap: only the variables of `env` reach a program (decision 105)
  call: `oriko build --out cv.pdf`
  today: LibreOffice got the whole environment of the call plus `FONTCONFIG_FILE`
  now: it gets `FONTCONFIG_PATH` and `FONTCONFIG_FILE`, both at the folder of the run, and no
  other variable: no `HOME`, `PATH` or `LANG`. Measured on macOS: the six tests of
  `tests/api/convert.api.spec.ts` match the PDFs of Google Docs, and a build through `bin/oriko.ts`
  leaves no folder in `TMPDIR`, no process and no socket in `/tmp`. Not measured on Linux, where
  `/usr/bin/soffice` may be a shell script that needs `PATH`
  proposal: none; `PATH` as fixed text in `env`, which adx's guide names for such a script, waits
  for a measurement on Linux
  kind: loss
  golden: no difference
  same gap as: W10
  open: taken: decision 105, only the variables of `env` reach a program; `PATH` as fixed text in
  `env` waits for a measurement on Linux, which no decision or adx `TODO.md` item covers either;
  the person decides at the end

## Passing outside the golden

What holds only between two packages, and the package that ends it. No line is open: every
command, `oriko` alone, `oriko schema`, a group alone, an unknown command and `--version` run on
adx.

## Golden changes

Every record that differs from the golden before the move, by its call number in the golden.

| Calls | Call | What changed | Source |
| --- | --- | --- | --- |
| 41, 42, 65 | `plan`, `plan --profile acme`, `plan --cv=jane` | the plan stands in `result`; `next` is gone | listed: README "One answer shape"; passing: the steps to `preview` and `build` come with them |
| 43 | `plan --profile broken` | refusal without `step`, `reason`, `next`, state "Nothing was changed."; path `profile.blocks.nobody`; command `oriko plan --profile` | adx's own: guide "The answer"; listed: decision 69; passing: the hint of `UNKNOWN_BLOCK` names `show` |
| 44 | `plan --profile` | `{ ok, result: { option, values: [{ value }] } }` | adx's own: guide "Options and their values" |
| 63 | `plan --dry-run` | refusal without `step`, `reason`, `next`, state "Nothing was changed."; `UNKNOWN_OPTION` in place of `OPTION_NOT_ALLOWED`, adx's wording | adx's own: guide "The answer", "A command that changes something", "How adx reads a call" |
| 64 | `plan --cv jane --cv jane` | refusal without `step`, `reason`, `next`, state "Nothing was changed."; adx's `REPEATED_OPTION`, with the command `oriko schema plan` | adx's own: guide "The answer", "How adx reads a call" |
| 66 | `plan -- --cv` | refusal without `step`, `reason`, `next`, state "Nothing was changed."; two `UNEXPECTED_ARGUMENT` issues, at `--` and at `--cv`, adx's wording | adx's own: guide "The answer", "How adx reads a call" |
| 67 | `plan --cv nope` | refusal without `step`, `reason`, `next`, state "Nothing was changed."; `NOT_IN_LIST` with the command `oriko plan --cv`, in place of `UNKNOWN_CV` | adx's own: guide "The answer"; listed: README "A value outside a list is `NOT_IN_LIST`" |
| 71 | `plan --profile broken --output text` | adx's text form; path `profile.blocks.nobody`; command `oriko plan --profile` | adx's own: guide "Run it"; listed: decision 69; passing: the hint of `UNKNOWN_BLOCK` names `show` |
| 79 | `plan` with two CVs | refusal shape; the command of `CV_REQUIRED` is `oriko plan --cv` | adx's own: guide "The answer", "Commands adx names" |
| 80 | `plan --cv erika --profile acme` | refusal shape; `CV_MISMATCH` gets the command `oriko plan --profile acme --cv` | adx's own: guide "The answer", "Commands adx names" |
| 126 | `plan --help` | exit 0 with what `plan` takes, in place of `UNKNOWN_OPTION` | adx's own: guide "What every tool gets" |
| 41, 42, 65 | `plan`, `plan --profile acme`, `plan --cv=jane` | `next` names `preview` and `build` again, the same two steps as before package 2 | passing: ends the passing difference of package 2, since `preview` and `build` run on adx |
| 45 | `preview --profile acme` | the sheets stand in `result.preview`; the step to `build` is the same | listed: README "One answer shape" |
| 46, 47 | `preview --profile acme --output text`, `preview --credits --output text` | the same sheets, then an empty line and adx's `Next:` block with the step to `build` | adx's own: guide "Run it" (the text form) |
| 48 | `build` | refusal shape; `SCHEMA` at `out` with adx's message and hint, in place of `MISSING_OPTION`; the command `oriko schema build` stays | adx's own: guide "The answer", "How adx reads a call" (a missing field) |
| 49 | `build --out` | refusal shape; adx's `MISSING_VALUE` wording, with the command `oriko schema build` | adx's own: guide "The answer", "How adx reads a call" (a missing value) |
| 50 | `build --out cv.docx --dry-run` | `{ ok, applied: false, result: { file, bytes, replaces, style, pages }, next }`; the step is the call without `--dry-run`, with the `does` of `build` | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`"; adx's own: guide "A command that changes something" |
| 51, 53 | `build --out cv.docx`, `build --out term.docx --style terminal --credits` | the answer shape of call 50 with `applied: true` and the upload step; the files keep their bytes and mode 644 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`", "`build` says `replace: 'always'`" (70); section 5 of the plan for the mode |
| 52 | `build --out cv.docx` again | `unchanged: true`; the record loses the file, which is not touched | listed: decision 81, the same bytes again write nothing (guide "Files") |
| 54 | `build --out cv.txt` | refusal shape; `WRONG_EXTENSION` keeps its path, message and hint | adx's own: guide "The answer" |
| 55 | `build --out ../cv.docx` | refusal shape; `PATH_OUTSIDE` in adx's words, "../cv.docx leads out of the root work" | adx's own: guide "The answer", "Files the call names" |
| 56 | `build --out nodir/cv.docx` | exit 0: the folder is created with mode 700 and the file with 644, in place of `FOLDER_NOT_FOUND` | listed: README "A missing folder of `--out` is created"; adx's own: guide "Files" (the mode of a folder adx creates) |
| 57 | `build --style` | `{ ok, result: { option, values: [{ value }] } }` | adx's own: guide "Options and their values" |
| 58 | `build --out x.docx --style nope --credits` | refusal shape; `NOT_IN_LIST` alone, with the command `oriko build --out x.docx --credits --style`, in place of `UNKNOWN_STYLE` and `CREDITS_NEED_TERMINAL` | listed: README "A value outside a list is `NOT_IN_LIST`"; adx's own: guide "Refusing bad input with a hint" (the layers) |
| 59 | `build --out x.docx --dry-run=yes` | refusal shape; adx's `UNEXPECTED_VALUE` wording, with the command `oriko schema build` | adx's own: guide "The answer", "How adx reads a call" |
| 118, 119, 120 | `photo set --file me.png --cv jane --dry-run`, `photo set --file me.png --cv jane`, `photo set --file me.png --profile acme` | the call names the picture with `--file`, in place of a word after the command | listed: README "`photo set --file me.png`" |
| 118, 119 | `photo set --file me.png --cv jane --dry-run`, `photo set --file me.png --cv jane` | exit 1, refusal shape; `ALREADY_EXISTS` for `cvs/jane.png`, which the seed holds, hint "add --replace to overwrite cvs/jane.png", command the same call with `--replace --dry-run`; call 119 writes nothing, where today it wrote `cvs/jane.png` and `cvs/jane.json` | listed: README "A second `photo set` needs `--replace`" (70); adx's own: guide "The answer", "A command that changes something" |
| 120 | `photo set --file me.png --profile acme` | `{ ok, applied, result: { photo, owner }, next }`: `photo` is `{ file, bytes, replaces }` of `profiles/acme.png`, `owner` the same of `profiles/acme.json` with `changes`; the step to `build` is the same; `profiles/acme.png` has mode 600, `profiles/acme.json` keeps 644 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`, and `changes` on a replace"; section 5 of the plan for the mode of a photo; adx's own: guide "Files" (a new file gets 0600, an updated one keeps its mode) |
| 121 | `photo set` | refusal shape; `SCHEMA` at `file` with adx's message and hint and the command `oriko schema photo set`, in place of `MISSING_INPUT` | listed: README "`photo set` without a file is adx's own refusal for a missing field"; adx's own: guide "The answer", "How adx reads a call" (a missing field) |
| 81, 82, 85 to 97 | the 15 edits on `erika` that write, from `contact add` to `block remove` | `{ ok, applied: true, result, next }`: `command` is gone, `written` is `applied`, `fits` and `layout` stand in `result` beside `file`, `bytes`, `replaces: true` and `changes`; the steps to `preview` and `build` are the same; `cvs/erika.json` keeps its bytes and its mode 644 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`, and `changes` on a replace", "One `after` for the 13 edits" (80); adx's own: guide "Files" (an updated file keeps its mode) |
| 83 | `item add --cv erika --json '{"block":"skills","value":"Rust"}' --dry-run` | the answer of call 86 with `applied: false`; the step is the call without `--dry-run`, `oriko item add --cv erika --block skills --json '{"value":"Rust"}'`, with the `does` of `item add`, in place of "repeat the call without --dry-run to write" | listed: README "One answer shape"; adx's own: guide "A command that changes something" (the dry run and the real run answer the same fields; the step after a dry run), "How adx reads a call" (options and `--json` fill one object) |
| 84 | `item add --cv erika --json '{"block":"skills","value":5}'` | refusal shape; `SCHEMA` keeps its path `value`, its message and its command `oriko schema item`, with adx's hint "Pass the input the schema of the command shows" | adx's own: guide "The answer", "Input that has parts" (a part only the handler can check); listed: decision 78 (`check` with `{ as: Item }`) |
| 35 | `profiles` | `{ ok, result: { items, total }, next }`: the profiles stand in `result.items` with the same fields; the step to `plan` is the same | listed: README "One answer shape" (`cvs` and `profiles` answer `{ items, total }`) |
| 98 | `profile set --profile globex --json` | refusal shape; adx's `MISSING_VALUE` wording, with the command `oriko schema profile set` | adx's own: guide "The answer", "How adx reads a call" (a missing value) |
| 99, 103 | `profile set --profile globex --json '{"cv":"jane","blocks":{"freelance":{"hidden":true}}}'`, `profile set --profile initech --json -` | `{ ok, applied, result: { name, file, bytes, replaces, changes, cv, fits, layout }, next }`: `stored` is `file`, `written` is `applied`, `added`, `changed` and `removed` stand in `changes` beside `more: 0`; the steps to `preview` and `build` are the same; the file keeps its bytes and has mode 600 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`, and `changes` on a replace" (`profile set` returns its own `changes`); section 5 of the plan and adx's own: guide "Files" (a new file gets 0600) |
| 100 | `profile set --profile globex --json '{"cv":"jane","blocks":{"freelance":{"hidden":true}}}'` again | exit 0 in place of `PROFILE_EXISTS`: the answer of call 99 with `unchanged: true` and empty `changes`, and the same two steps; nothing is written | listed: decision 81, README "The same profile again writes nothing" |
| 101 | `profile set --profile globex --replace --json '{"cv":"jane","order":["awards"]}' --dry-run` | the answer shape of call 99 with `applied: false` and `replaces: true`; the step is the call without `--dry-run`, `oriko profile set --profile globex --cv jane --order awards --replace`, with the `does` of `profile set`, in place of "repeat the call without --dry-run to write" | listed: README "One answer shape"; adx's own: guide "A command that changes something" (the step after a dry run), "How adx reads a call" (options and `--json` fill one object) |
| 102 | `profile set --profile globex --json '{"cv":"jane","blocks":{"nobody":{"hidden":true}}}'` | refusal shape; `UNKNOWN_BLOCK` keeps its path `blocks.nobody`, its message and its hint, and has no command, where the old shell names `oriko show --cv jane --block` | adx's own: guide "The answer"; listed: decision 69 (the path starts with a field of the input); passing: the hint of `UNKNOWN_BLOCK` names `show`, package 7 (log, "Passing outside the golden") |
| 103 | `profile set --profile initech --json -` | the call names `--json -` for the profile piped to stdin | listed: README "Input through stdin is `--json -`" |
| 104 | `profile show --profile globex` | `name`, `profile` and `posting` stand in `result`; the step to `plan` is the same | listed: README "One answer shape" |
| 105 | `profile show --profile nope` | refusal shape; `NOT_IN_LIST` at `profile` with the command `oriko profile show --profile`, in place of `UNKNOWN_PROFILE` with `oriko plan --profile` | listed: README "A value outside a list is `NOT_IN_LIST`" (`--profile` has a source); adx's own: guide "The answer", "Commands adx names" |
| 34, 78, 131 | `cvs` | `{ ok, result: { items, total }, next }`: the CVs stand in `result.items` with the same fields; the steps to `show` and `profiles` are the same | listed: README "One answer shape" (`cvs` and `profiles` answer `{ items, total }`) |
| 70 | `cvs --output text` | adx's text form of a list: `items` and `total`, then an empty line and the `Next:` block with the steps to `show` and `profiles` | adx's own: guide "Run it" (the text form); listed: README "One answer shape" |
| 36 | `show` | the outline stands in `result` beside `cv` and `pages`; the step to `show` that needs `block` is the same | listed: README "One answer shape" |
| 37 | `show --block` | `{ ok, result: { option, values: [{ value, does }] } }`: each block id with its kind, section and title in `does`, in place of the whole outline and the name of the CV, which `show` answers (call 36) | adx's own: guide "Options and their values" |
| 38 | `show --block awards` | the block stands in `result` | listed: README "One answer shape" |
| 39 | `show --block nope` | refusal shape; `NOT_IN_LIST` at `block` with the command `oriko show --block`, in place of `UNKNOWN_BLOCK` with `oriko show --cv jane --block` | listed: README "A value outside a list is `NOT_IN_LIST`" (the `--block` of `show` has a source); adx's own: guide "The answer", "Commands adx names" |
| 40 | `show --cv` | `{ ok, result: { option, values: [{ value }] } }` | adx's own: guide "Options and their values" |
| 68 | `show --block -x` | refusal shape; adx's `UNKNOWN_OPTION` at `x`, "show has no option -x", with the command `oriko schema show` | adx's own: guide "The answer", "How adx reads a call" (an unknown option) |
| 69 | `cvs extra` | refusal shape; adx's `UNEXPECTED_ARGUMENT` wording; the command `oriko schema cvs` stays | adx's own: guide "The answer", "How adx reads a call" (a word after the options) |
| 72 | `init --cv erika --dry-run --json -` | the call names `--json -` for the input piped to stdin; `{ ok, applied: false, result: { cv, photo, placeholder }, next }`: `cv` and `placeholder` are `{ file, bytes, replaces }` of `cvs/erika.json` and `placeholder.png`, `photo` is `placeholder.png`; the step is the call without `--dry-run`, its input as options, with the `does` of `init`, in place of "repeat the call without --dry-run to write" that needs `json` | listed: README "Input through stdin is `--json -`", "One answer shape", "A write answers `{ file, bytes, replaces }`", "`init` writes one shared placeholder photo" (70); adx's own: guide "A command that changes something" (the step after a dry run), "How adx reads a call" (options and `--json` fill one object) |
| 73, 130 | `init --cv erika --json …` | the answer of call 72 with `applied: true`; the steps to `contact add`, `block add` and `photo set` are the same, and need `value`, `block` and `file`; `cvs/erika.json` names `placeholder.png` and has mode 600, and `placeholder.png` of the data folder, mode 600, is written in place of `cvs/erika.png` with mode 644; call 130 creates the data folder and `cvs` with mode 700 | listed: README "`init` writes one shared placeholder photo" (70), "One answer shape", "A write answers `{ file, bytes, replaces }`"; section 5 of the plan for the mode; adx's own: guide "Files" (a new file gets 0600, a folder adx creates 0700), "The data directory" (the first real write creates a missing default folder), "Next steps" (`needs` names input fields) |
| 74 | `init --cv erika --json …` again | refusal shape; `CV_EXISTS` keeps its path, message and hint, and gets the command `oriko init --language de --first-name Erika --last-name Muster --role Entwicklerin --cv`, which lists the names taken | adx's own: guide "The answer", "Refusing bad input with a hint" (adx fills `command` at a field that has a source) |
| 75 | `init --cv` | exit 0 with `{ ok, result: { option, taken } }`, the names already taken, in place of `MISSING_VALUE` with the command `oriko show --cv` | adx's own: guide "A command that changes something" (`fresh` answers the names taken), "Options and their values" |
| 76 | `init --cv x --json '{'` | refusal shape; adx's `INVALID_JSON` at `json`, its wording and hint, with the command `oriko schema init` | adx's own: guide "The answer", "How adx reads a call" |
| 77 | `init --cv x` | refusal shape; `SCHEMA` at `language`, `firstName`, `lastName` and `role` with adx's hint and the command `oriko schema init`, in place of `MISSING_INPUT` at `json` | adx's own: guide "The answer", "How adx reads a call" (a missing field) |
| 122 | `cvs --home relative-home` | `ROOT_NOT_FOUND`, kind ask, no path, in place of `NO_CV` at `home` | listed: README "The data folder" (13, 35); adx's own: a relative `--home` is refused |
| 123 | `cvs --home posting.txt` | `ROOT_NOT_FOUND`, kind ask, no path, for the relative path, in place of `NOT_A_DIRECTORY` at `home` | adx's own: a relative `--home` is refused (guide "Moving the directory") |
| 124 | `cvs --home` | refusal shape; adx's `MISSING_VALUE` wording and hint, with the command `oriko schema cvs` | adx's own: guide "The answer", "How adx reads a call" (a missing value) |
| 125 | `cvs --output yaml` | refusal shape; `NOT_IN_LIST` at `output` with the command `oriko --output`, in place of `UNKNOWN_OUTPUT` | adx's own: guide "What every tool gets" (the options adx adds), "Options and their values" (a value outside a list) |
| 129 | `cvs` in a home without `~/.oriko` | refusal shape; `NO_CV` with no path, message "The data directory holds no CV", hint "Check --home, or create a CV with the command and the fields it needs", command `oriko init`, in place of `oriko schema init` | listed: README "Hints across folders" (73), "A path cannot point into a stored file on its own"; log W3, W4 |
| 43, 71 | `plan --profile broken`, the same with `--output text` | `UNKNOWN_BLOCK` names `oriko show --profile broken --block`, the block ids of the CV of that profile, in place of adx's `oriko plan --profile` | listed: decision 79 (README "The hint for `UNKNOWN_BLOCK` takes the CV and the profile from the refused call"); passing: ends the passing difference of package 2 |
| 102 | `profile set --profile globex --json '{"cv":"jane","blocks":{"nobody":{"hidden":true}}}'` | `UNKNOWN_BLOCK` names `oriko show --cv jane --profile globex --block`: globex is stored since call 99, so the step carries it beside `--cv jane` | listed: decision 79; passing: ends the passing difference of package 6 |
| 81, 82, 85 to 97 | the 15 edits on `erika` that write | `cvs/erika.json` names `placeholder.png`, so the answer counts 2 bytes more, and the file keeps mode 600, the mode `init` gave it | listed: README "`init` writes one shared placeholder photo" (70); adx's own: guide "Files" (an updated file keeps its mode) |
| 83 | `item add --cv erika --json '{"block":"skills","value":"Rust"}' --dry-run` | the answer counts 2 bytes more, as the CV names `placeholder.png` | listed: README "`init` writes one shared placeholder photo" (70), in a record of another call on the same stored file (section 5 of the plan) |
| 106, 109 | `read --posting posting.txt --profile globex`, `read --posting other.txt --profile globex --replace` | `{ ok, applied: true, result: { read, profile, posting }, next }`: `written` is `applied`, `read` keeps its entries with `stored`, `posting` is `{ file, bytes, replaces }` of `profiles/globex.posting.md`, with `changes` on the replace of call 109; the step to `schema` says adx's "shows the schema of profile", and the step to `profile set` needs `cv` and `blocks` in place of `json`; the posting has mode 600 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`, and `changes` on a replace", "Steps to `schema`" (77); adx's own: guide "Next steps" (`needs` names input fields), "Files" (a new file gets 0600, a replaced one keeps its mode); passing: ends the passing line of call 106 |
| 107 | `read --posting posting.txt --profile globex` again | the answer of call 106 with `unchanged: true` in `posting` and `applied: true`, in place of `written: false`; nothing is written | listed: decision 81, the same bytes again write nothing; adx's own: guide "Files" (a real run that writes nothing answers `applied: true`) |
| 108 | `read --posting other.txt --profile globex` | refusal shape; `ALREADY_EXISTS` at no field, "profiles/globex.posting.md exists and holds other bytes", hint "add --replace to overwrite profiles/globex.posting.md", command the same call with `--replace --dry-run`, in place of `POSTING_EXISTS` at `posting` | listed: README "`ALREADY_EXISTS` replaces two codes" (10, 31); adx's own: guide "The answer", "A command that changes something" |
| 110 | `read --posting posting.txt` | refusal shape; `MISSING_OPTION` keeps its path, message and hint, and its command is `oriko read --posting posting.txt --profile`, which answers the names taken, in place of `oriko read --profile` | adx's own: guide "The answer", "Refusing bad input with a hint" (adx fills `command` at a field that has a source, with the fields of the call). The code keeps its name `MISSING_OPTION`: adx does not own it and starts with it declared (measured, W46), so it needs no name of its own |
| 111 | `read --posting http://example.com/job --profile globex` | refusal shape; `ADDRESS_NOT_ALLOWED` in place of `URL_NOT_ALLOWED`, with the same path, message and hint | a logged loss: W46, with the name of decision D21; adx's own: guide "The answer" |
| 112 | `read --posting https://127.0.0.1/job --profile globex` | refusal shape; `PRIVATE_ADDRESS` keeps its path, message and hint | adx's own: guide "The answer" |
| 113, 114 | `read --notes posting.txt --cv jane`, `read --notes posting.txt --notes other.txt --cv jane` | `{ ok, applied: true, result: { read, cv, notes }, next }`: `notes` is `{ file, bytes, replaces }` of `cvs/jane.notes.md`, with `changes` on the update of call 114; the step to `show` is the same; the notes have mode 600 | listed: README "One answer shape", "A write answers `{ file, bytes, replaces }`, and `changes` on a replace"; section 5 of the plan for the mode; adx's own: guide "Files" (a new file gets 0600, an updated one keeps its mode) |
| 115 | `read --resume other.txt` | `{ ok, applied: true, result: { read }, next }`, in place of `written: false`; the step to `init` needs `cv`, `language`, `firstName`, `lastName` and `role` in place of `cv` and `json`, and the step to `schema` says adx's "shows the schema of init" | listed: README "One answer shape", "Steps to `schema`" (77); adx's own: guide "Files" (a real run that writes nothing answers `applied: true`), "Next steps" (`needs` names input fields) |
| 116 | `read --resume missing.pdf` | refusal shape; `SOURCE_NOT_FOUND` in place of `FILE_NOT_FOUND`, with the same path, message and hint | listed: README "Five codes get a name of their own"; log W46; adx's own: guide "The answer" |
| 117 | `read` | refusal shape; `NOTHING_TO_READ` in place of `MISSING_INPUT`, with the same path, message, hint and command `oriko schema read` | listed: README "Five codes get a name of their own"; log W46; adx's own: guide "The answer" |
| 1, 128 | `oriko` alone | `{ ok, result: { name, version, does, skill, commands }, next }`: `home`, `cvs` and `profiles` are gone, `commands` names each command with its `does`; the first steps are the same, and the step to `init` of call 128 needs `cv`, `language`, `firstName`, `lastName` and `role` in place of `cv` and `json` | listed: README "The start answer holds no data" (72); adx's own: guide "What every tool gets" (the tool alone), "Next steps" (`needs` names input fields) |
| 2 | `schema` | adx's overview: `commands` with the input of each, `shapes`, the `options` adx gives, `roots`, `kinds`, `codes` with kind and hint, and the `limits` of a call, in `result`; the old option texts, `schemas`, `kinds` of a block, `icons` and `limits` of oriko are gone: the block kinds, the icons and the sizes of a CV stand in the shapes, the byte limits of the input and of a photo in the hints of `JSON_TOO_LARGE` and `PICTURE_TOO_LARGE`, those of `read` and the seconds of LibreOffice in the texts of the fields of `read` and `build`; what the data folder holds stands in no answer | listed: README "`oriko schema` is adx's command" (rule 2); adx's own: guide "What every tool gets" (`tool schema`); a logged loss: W58 |
| 3 | `schema schema` | exit 1, refusal shape; `UNKNOWN_COMMAND` "oriko schema knows no schema: it shows a command or a shape", no path, command `oriko schema`, since `schema` is adx's own command, and neither a command of the tool nor a shape | listed: README "`oriko schema` is adx's command"; adx's own: guide "The answer", "How adx reads a call" (an unknown command) |
| 4 to 27 | `schema <command>` for each of the 24 commands | `{ ok, result: { command, does, input, fields, options, example, lists, global, … } }` in place of `{ ok, name, does, options, required, requiredWith, words, input }`: `input` is the schema of the command on adx, every field stands in `fields` with its option, its text and `required` where the command needs it, `options` names those adx gives the command; `photo set`, `profile set` and `init` describe their form on adx, with `--file`, `--replace` and the fields as options; the texts of the sources of `read` name their byte limits and, for `--posting`, the `--profile` beside it, and the text of `--out` of `build` the seconds of LibreOffice | listed: README "`oriko schema` is adx's command"; adx's own: guide "What every tool gets" (`tool schema <command>`); ends the three passing lines of `schema photo set`, `schema profile set` and `schema init` |
| 28 to 32 | `schema master`, `schema profile`, `schema block`, `schema item`, `schema contact` | `{ ok, result: { shape } }` in place of `{ ok, name, input }`; the JSON Schema of each shape is the same | listed: README "Shapes" (72); adx's own: guide "What every tool gets" (`tool schema <shape>`) |
| 33 | `schema nope` | refusal shape; adx's `UNKNOWN_COMMAND` wording, "oriko schema knows no nope: it shows a command or a shape", no path; the command `oriko schema` stays | adx's own: guide "The answer", "How adx reads a call" (an unknown command) |
| 60 | `block` | `{ ok, result: { commands: [{ command, does }] } }`, each action as its whole call with what it does, in place of `{ ok, command, values }` | adx's own: guide "What every tool gets" (`tool <group>`) |
| 61 | `block frobnicate` | refusal shape; adx's `UNKNOWN_COMMAND` wording, "oriko block has no command frobnicate", no path; the command `oriko block` stays | adx's own: guide "The answer", "How adx reads a call" (an unknown command) |
| 62 | `plna --nmae x again` | refusal shape; `UNKNOWN_COMMAND` alone, "oriko has no command plna", no path, with the command `oriko` in place of `oriko schema`; the issue `UNKNOWN_OPTION` at `nmae` is gone | adx's own: guide "The answer", "How adx reads a call" (an unknown command), "Refusing bad input with a hint" (the layers) |
| 127 | `--version` | exit 0 with `{ ok, result: "0.1.0" }` in place of `UNKNOWN_OPTION` | adx's own: guide "What every tool gets" (`tool --version`) |
| 2 | `schema` | `NOT_A_FILE` and `NOT_A_DIRECTORY` hold adx's new hints, `--replace` says "lets a write replace a file that holds other bytes, or a link", and `TARGET_NOT_A_FILE` is gone from `codes` | listed: adx decision 92 (gaps 1 and 15; `TARGET_NOT_A_FILE` falls away, adx-gaps.md gap 1); adx's own: the hints of `files/issues.ts` and the help of `--replace` in `command/runner.ts`, adx 20bf3d9 |
| 11, 12, 14 | `schema read`, `schema profile set`, `schema photo set` | the option `--replace` says "lets a write replace a file that holds other bytes, or a link" | adx's own: the help of `--replace` in `command/runner.ts`, adx 20bf3d9 (decision 92) |
| 2 | `schema` | `roots` names what each root holds, `does`, and where it lies by default, `place`: home "holds the CVs, profiles and photos" at `~/.oriko`, work "takes the documents build writes" at "the working directory" | listed: adx decision 97 (gap 12), adx b2894e5; ends the loss W58 |
| 55 | `build --out ../cv.docx` | `PATH_OUTSIDE` names the word of `--out`: "The output ../cv.docx leads out of the root work" | listed: adx decision 93 (`outFile(work, { as: 'output' })`), adx b2894e5 |
| 108 | `read --posting other.txt --profile globex` | `ALREADY_EXISTS` stands at `profile`, "The posting profiles/globex.posting.md exists and holds other bytes"; hint and command are the same | listed: adx decision 93 (`postingFile` at `profile`, as `posting`), adx b2894e5 |
| 118, 119 | `photo set --file me.png --cv jane --dry-run`, `photo set --file me.png --cv jane` | `ALREADY_EXISTS` stands at `cv`, "The photo cvs/jane.png exists and holds other bytes"; hint and command are the same | listed: adx decision 93 (the photo at the field of its owner, as `photo`), adx b2894e5 |
| 129 | `cvs` in a home without `~/.oriko` | `NO_CV` stands at `home`, "The data directory holds no CV, in <ROOT>/home/.oriko"; hint and command are the same | listed: adx decision 97 (`noCv.at(home, …)`), adx b2894e5; ends the losses W3 and W4 |
| 2 | `schema` | `codes` names adx's `PATH_REFUSED`, kind fix, hint "Pass another path, or ask the person for the rights on this one", and oriko's code of the same name is `SOURCE_REFUSED`, with its kind and hint | listed: adx decision 94 (adx 9de3e5c), `PATH_REFUSED` is adx's; the name `SOURCE_REFUSED` the person's (2026-11-29), log W72 |
| 122, 123 | `cvs --home relative-home`, `cvs --home posting.txt` | `ROOT_NOT_FOUND` stands at `home`; message, kind and hint are the same | listed: adx decision 97 (a refusal of a root at the start stands at the root), finding F4 of package 4, which D46 moved into adx package 5, built in adx 9de3e5c |
| 2 | `schema` | `roots` names `here` "holds the files the person names from the working directory" at "the working directory", `files` "holds the files the person names, which oriko only reads" at `~` with `ORIKO_FILES` and `--files`, and `assets` "holds the icons and the placeholder photo oriko ships" with no place; `codes` loses `NO_PICTURE`, `PICTURE_NOT_A_FILE` and `PICTURE_TOO_LARGE`, and `SOURCE_REFUSED` stands among the codes of `read`; the field `file` of `photo set` names the photo byte limit | listed: adx decision 96 (adx 91224dc), the roots that only read, one at a fixed path; log W11, W19, W20 |
| 4 to 27, 126 | `schema <command>` for each of the 24 commands, `plan --help` | `options` names `--files`, "the directory of the root files, in place of ORIKO_FILES" | listed: adx decision 96 (adx 91224dc): a root from envDir takes an option of its name (13, 28) |
| 14 | `schema photo set` | the example names `me.png` in place of `assets/placeholder.png`; `--file` says "the picture, a PNG or JPEG file of at most 20000000 bytes: a relative path starts at the working directory, an absolute one lies there or below the directory of --files, the home directory by default" | listed: adx decision 96 (adx 91224dc), `inFile([here, files], { as: 'photo' })`; log W19, W23 |
| 118, 119 | `photo set --file me.png --cv jane --dry-run`, `photo set --file me.png --cv jane` | the command of `ALREADY_EXISTS` names the picture from `/`, `--file <ROOT>/work/me.png` | listed: adx decision 96 (adx 91224dc): a step names a path of a list of roots from `/` |
| 2 | `schema` | `codes` loses `ADDRESS_NOT_ALLOWED`, `PRIVATE_ADDRESS`, `TOO_MANY_REDIRECTS`, `ENCODING_NOT_ALLOWED`, `HTTP_STATUS`, `DOWNLOAD_FAILED` and `SITE_BUSY`; `remotes` names `web`; `limits` names "server redirects", at most 5, "the redirects a public remote follows in one try"; the texts of `posting`, `notes` and `resume` of `read` say "20 seconds a try" | listed: adx decision 99 (adx 369879b), adx reads the address of a source and raises its own codes; log W45, W46, W77 |
| 11 | `schema read` | `--posting`, `--notes` and `--resume` say "20 seconds a try" in place of "20 seconds" | listed: adx decision 99 (adx 369879b), `seconds` of a remote holds for one try; log W77 |
| 111 | `read --posting http://example.com/job --profile globex` | `URL_NOT_ALLOWED` in place of `ADDRESS_NOT_ALLOWED`, "http://example.com/job is no https address", hint "Give a value that names one item, and an http or https address for the server"; path and kind are the same | listed: adx decision 99 (adx 369879b), every refused address is `URL_NOT_ALLOWED`; a logged loss: W76 |
| 112 | `read --posting https://127.0.0.1/job --profile globex` | `URL_NOT_ALLOWED` in place of `PRIVATE_ADDRESS`, "https://127.0.0.1/job is no public address", with the same hint as call 111; path and kind are the same | listed: adx decision 99 (adx 369879b), an address that is not public is `URL_NOT_ALLOWED`, no new code; a logged loss: W76 |
| 2 | `schema` | `programs` names `soffice`, as "LibreOffice", at its five places, 120 seconds and 20000000 bytes (`programs: []` since adx aa213bc); the root `assets` "holds the icons, the fonts and the placeholder photo oriko ships"; `NOT_INSTALLED` and `CONVERSION_FAILED` stand after `INDEX_OUT_OF_RANGE` in `codes`, since `cli/oriko.ts` imports `#pdf` before `#profile` and `#read`, and adx lists the codes in the order `code()` made them; the hint of `NOT_INSTALLED` names the install commands of macOS and of Debian or Ubuntu | listed: adx decision 105 (adx aa213bc), `schema` lists each program; the hint is oriko's (D78); log W10, W74, W85, W87 |

## Decisions of the coordinator

Every decision the coordinator of the move took without the person, by the person's rule: the
work stops only when an approach cannot work at all, and everything else is decided and logged.

- D1, package 2
  question: what is the command of a `SCHEMA` issue inside a stored CV or profile, before the
  tool lists its shapes
  variants: (a) adx's fallback, the schema of the command that ran, until a later package lists
  the shapes; (b) the tool lists the shapes `master` and `profile` from package 2 on
  choice: b
  reason: with (a) the command shows the two options of `plan` and no longer the shape that
  failed, a function oriko has today; (b) keeps it with what adx offers
- D2, package 2
  question: which file an issue of the check or of the page plan lies in, `cv` or `profile`
  variants: (a) by a list of codes; (b) below `profile` when the profile holds a value at the
  path; (c) as (b), but an issue the CV alone raises always lies in the CV
  choice: c
  reason: a list of codes misplaces every issue that only arises with the profile laid over the
  CV; (b) alone misplaces an issue of the CV whose path the profile also holds; with (c) a path
  always leads to a value in the file its first part names
- D3, package 2
  question: does the lowest Node version rise from 24 to 24.2, as adx's guide asks
  variants: (a) raise it in `package.json`, `install.sh`, `docs/compatibility.md` and the README;
  (b) keep 24
  choice: b
  reason: adx's `package.json` asks for `>=24`, and the one use of 24.2 is `import.meta.main` in
  an example of adx, which `bin/oriko.ts` does not use
- D4, before package 3
  question: does oriko's own code that the plan keeps stay, under the rule that no workaround
  weakens a check of adx
  variants: (a) it stays as planned, and nothing is added beyond it: the source of `read`, the
  picture of `photo set`, the files under `assets/`, LibreOffice; (b) it goes, and each loss is
  logged
  choice: a
  reason: the person decided each of them before the rule, and each keeps every check and byte
  limit it has today; with (b) `read` and `photo set` could take no file the person names
- D5, before package 3
  question: how a test gives `build` a LibreOffice that is not the real one
  variants: (a) a variable names the program; (b) the test replaces, in its own process, the
  function that finds the program; (c) only the conversion is tested, and `build` never with a
  PDF
  choice: b
  reason: with (a) a variable would decide which program oriko starts; (c) leaves the way
  through `build` untested; (b) needs no new input of the program (W10)
- D6, before package 3
  question: are golden calls added for a photo stored with `--replace` and for `ALREADY_EXISTS`
  of `profile set`, which no record shows any more after packages 4 and 6
  variants: (a) add them with those packages; (b) keep the call list as it is until the review
  at the end, and cover both cases with a test in the process of the test
  choice: b
  reason: the call list changes only where a listed change alters the form of a call, so every
  other difference of the golden stays a comparison of the same calls
- D7, package 3
  question: the code that starts LibreOffice reads three things of the environment, as it does
  today: on Windows the folders `PROGRAMFILES` and `PROGRAMFILES(X86)` to find the program, the
  temporary folder, and the whole environment it hands to LibreOffice. Does that stay, now that
  the code runs inside a command on adx
  variants: (a) it stays as it is (W10); (b) fixed paths on Windows and an environment cut down
  to a list
  choice: a
  reason: nothing was built for the move, it is the kept own code of D4, and no check of adx is
  weakened, since adx starts no program; (b) would change which installations of LibreOffice
  oriko finds, with no call that asks for it
- D8, before package 4
  question: oriko's own code that reads a file the person names raises `FILE_NOT_FOUND`,
  `NOT_A_FILE` and `INPUT_TOO_LARGE` today. adx owns these names, and a tool cannot declare
  them. What are the codes called now
  variants: (a) one code for every failed read; (b) a code of its own per case, named after the
  thing that was read, with the kind and the hint of today; (c) no check of oriko's own, and
  whatever the read throws goes to adx
  choice: b, for the picture of `photo set`: `NO_PICTURE` (the name of adx's sketch),
  `PICTURE_NOT_A_FILE` and `PICTURE_TOO_LARGE`. A code adx does not own keeps its name
  reason: (a) hides from the caller what to fix; (c) drops the byte limit and the refusal of a
  folder, two checks oriko has today; (b) keeps every check and tells the cases apart as today
- D9, package 4
  question: what does the `example` of `photo set` name. The test kit calls every command with
  its example, and the picture lies in no root, so the kit can put none where the call finds it
  variants: (a) no example; (b) the absolute path of a picture the package ships; (c) the path
  of that picture relative to the root of the repository, `assets/placeholder.png`
  choice: c
  reason: with (a) the test kit fails, since a command with a required field and no example
  cannot be called validly; (b) would put a path of one machine into `schema` and into the
  golden; (c) passes while the test runs in the root of the repository (W23). The test of the
  whole program in the last package runs elsewhere and is decided there
- D10, package 5
  question: an edit that leaves the CV too long for its pages is stored, and its answer lists
  what does not fit under `layout`. In which form do these issues stand there
  variants: (a) as today, with paths into the CV and no command; (b) in the form of a refusal of
  adx, below the field `cv` and with adx's command
  choice: a
  reason: `layout` is data of a successful answer and no refusal, so nothing of adx sets its
  form; (a) keeps what a caller of today reads there
- D11, before package 6
  question: what does `profile set` answer to a call that names no field of a profile. Today a
  call without input is refused, and `--json '{}'` stores an empty profile. On adx every field
  of a profile is optional, and text piped to stdin is ignored without `--json -`, so a call in
  the old form, with the profile piped, would store an empty profile, and with `--replace` over
  the stored one
  variants: (a) the call stores an empty profile, as adx reads it; (b) a call that names no
  field of a profile is refused, with a hint that names `--json -`
  choice: b
  reason: with (a) a caller who pipes a profile the old way loses the stored profile without a
  word; (b) costs one thing, `--json '{}'` no longer stores an empty profile, and a profile that
  changes nothing is still stored with its field `cv` alone
- D12, package 6
  question: a write of adx follows a link at its target to a file inside the root and changes
  that file (W18, W25, W34). With `profile set --replace` a link `profiles/NAME.json` to a stored
  CV replaced that CV, and no answer named it. What do the commands that write a place the call
  names do with such a link
  variants: (a) the loss is taken and logged, as W18 and W25 said; (b) a write whose target
  exists and is no regular file of the root's list is refused, before anything is staged
  choice: b, by `targetIssue` of `core/home.ts` for `profile set`, `photo set` and `build`, with
  oriko's code `TARGET_NOT_A_FILE`, kind fix, at the field that names the target
  reason: with (a) a stored file is replaced without a word; (b) reads nothing but adx's `exists`
  and `list` and weakens no check of adx. Measured: `exists` is true for a link to a file inside
  the root, false for a link that leads nowhere and for a folder, and a link that leads out of
  the root is adx's `PATH_OUTSIDE`; the list holds regular files only. So the refusal meets
  exactly the link adx writes through; the other three adx replaces or refuses itself. The old
  behavior, the link replaced by the new file, stays lost
- D13, package 6
  question: `photo set` writes two files, the photo and the file that names it. Does the check
  of D12 run for both
  variants: (a) for both; (b) for the photo only
  choice: b
  reason: the file that names the photo is a name the list of its folder answered, so it is a
  regular file already: a link `profiles/NAME.json` is `NOT_IN_LIST` at `profile` (measured), and
  a CV comes from the list of CVs. A second check would repeat the same question
- D14, package 6
  question: adx reads the input itself, up to 1,048,576 characters, and hands a handler its
  value. Today an input past 1,000,000 bytes is refused. Which limit holds for `profile set`
  and the edits
  variants: (a) adx's limit alone; (b) oriko counts the value as compact JSON against its own
  limit, with its own code `JSON_TOO_LARGE`
  choice: b
  reason: (b) keeps the limit a stored file has today as far as adx allows; an input that is
  larger only by its spaces passes now, at most up to adx's limit (W35)
- D15, package 6
  question: a profile whose content equals the stored one, in another key order or spacing,
  differs in its bytes, so adx answers `ALREADY_EXISTS`. What does `profile set` answer
  variants: (a) `ALREADY_EXISTS`, as adx compares; (b) the stored text is written back, so adx
  answers `unchanged: true`
  choice: b
  reason: decision 81 says the same profile again writes nothing, and the same content is the
  same profile; the cost is that `--replace` does not rewrite a stored profile whose spacing
  alone differs (W32)
- D16, package 7
  question: the plan says the pure code, the check of a CV and the page plan, raises issues of
  adx itself. Does it
  variants: (a) it keeps issues of its own, which `raised`, `turnedEach` and `issueAt` turn once
  the field of the call is known; (b) it raises issues of adx through a callback for the path;
  (c) it builds issues of adx without `code()`
  choice: a, so this part of the plan is not done
  reason: a public issue of adx shows its code, its path and its command only, so the `layout`
  of a successful answer, which holds code, path, message and hint as data (D10), cannot be
  built from one; and the file an issue lies in (D2) is decided by code and path before the
  issue has a field. (c) would go around the one way adx declares a code (W41)
- D17, package 7
  question: the hint of `UNKNOWN_BLOCK` carries `--cv` and `--profile` into `show`. adx checks
  each carried value alone, so with a stored profile of another CV the named command refused
  with `CV_MISMATCH`. How does the hint name a command that runs
  variants: (a) the source of `--profile` of `show` lists, beside a `--cv`, only the profiles
  of that CV and those that name none, so a profile of another CV falls out of the step; (b)
  the hint carries `--cv` alone, and loses the profile where only the profile names the CV;
  (c) the loss is logged
  choice: a
  reason: (a) keeps the hint whole in every command that raises the code. Its cost:
  `show --cv X --profile P` with a profile of another CV is `NOT_IN_LIST` at `profile`, where
  it was `CV_MISMATCH` at `cv` (W42)
- D18, package 7
  question: the source of `--block` needs the CV of the call. What does it answer when no CV
  can be shown
  variants: (a) an empty list, as the sketch; (b) the refusal of the CV, thrown as adx's
  `Refused`
  choice: b
  reason: with (a) `NO_CV`, `CV_REQUIRED`, `UNKNOWN_CV` and `SCHEMA` would all turn into
  `NOT_IN_LIST` with an empty list. (b) rests on adx answering a refusal a source throws as the
  refusal of the call, which its code does and its guide does not promise (W36)
- D19, package 7
  question: `init` loses two checks the old command ran: the byte limit of its input and the
  check of the new CV. Does it get them back
  variants: (a) both are called again; (b) neither
  choice: b
  reason: the input of `init` is a strict object of five bounded fields, so a call of the limit
  could never refuse, and a CV built from these fields cannot fail the check: both would be
  lines no input reaches. An input padded with spaces passes up to adx's own limit (W35)
- D20, package 7
  question: call 83, a dry run of `item add`, differs in the golden, outside the calls the plan
  lists for this package. Is that a bug
  variants: (a) a bug; (b) a listed change in a record of another call
  choice: b
  reason: the answer counts 2 bytes more, since the CV names `placeholder.png` in place of
  `cvs/erika.png`; the plan counted the 15 records that write the file and missed the one dry
  run on it
- D21, before package 8
  question: `read` raises codes adx owns, which a tool cannot declare. Which names do they get
  variants: (a) the names of the sketch where it has them, and for the rest a name after the
  thing, by the rule of D8; (b) one code for every refusal of a source
  choice: a. `MISSING_INPUT` is `NOTHING_TO_READ` and `FILE_NOT_FOUND` is `SOURCE_NOT_FOUND`
  (both of the sketch); `NOT_A_FILE` is `SOURCE_NOT_A_FILE`, `INPUT_TOO_LARGE` is
  `SOURCE_TOO_LARGE`, `URL_NOT_ALLOWED` is `ADDRESS_NOT_ALLOWED`, `NETWORK_FAILED` is
  `DOWNLOAD_FAILED` and `SERVER_BUSY` is `SITE_BUSY`, the last two of kind retry. A name changes
  only where adx refuses the declaration of the old one; a code adx does not own keeps its
  name. So `MISSING_OPTION` keeps its name: the sketch renames it to `PROFILE_NEEDED`, but adx
  accepts its declaration (measured in package 8), and the plan lists the new name as a change
  that may happen, not one that must
  reason: (b) would take from a caller the difference between a file to fix, an address to
  change and a download to repeat; (a) keeps one code per cause, as today
- D22, before package 8
  question: `conformance` calls the `example` of a command, and the example of `read` needs a
  source that is there. Which one
  variants: (a) a file of the package, relative to its root, read with the option that stores
  nothing; (b) an https address; (c) no example; (d) a posting of the package, relative to its
  root, stored beside a profile
  choice: first a, as D9 for `photo set`; changed to d in package 8
  reason: (b) would make a test load from the network, and (c) leaves the schema without a
  call an agent can copy. (a) cannot pass: the test kit of adx calls the example of every
  command that writes with `--replace`, and a call that stages no write refuses that option
  (adx `kit/checks.probes.ts`, measured). (d) writes only in the scratch folder of the kit and
  passes while the test runs in the root of the repository (W49); the test of the whole
  program is decided in package 9
- D23, package 8
  question: `--profile` of `read` names the file of a posting and, for notes, only picks a
  stored profile. Which names does it accept
  variants: (a) an id always; (b) an id beside `--posting`, any name a stored profile has for
  notes alone, as today
  choice: b
  reason: (a) refused a notes call that ran before and has no source in the plan. With (b) the
  check of the command holds the name to an id wherever it becomes a path, and for notes the
  name is only compared with the list of stored profiles, so no name reaches a path
- D24, before package 9
  question: the test kit of adx calls the whole program in a scratch working directory. The
  examples of `photo set` (D9) and `read` (D22) name a file of the package relative to its root,
  which is not there. How is the program held to the rules
  variants: (a) a setting of the kit places the two files where the calls run, if it has one;
  (b) oriko resolves a relative path at the root of the package when the working directory
  lacks it; (c) the examples name a path of this machine; (d) the program is not checked by
  the kit, the tool is, and the loss is logged
  choice: a where the kit allows it, else d
  reason: (b) would change what a relative path means for every caller, and (c) puts a path of
  one machine into the schema. With (d) the tool is still held to every rule in the root of
  the repository, and the golden calls the program itself 131 times
  outcome, package 9: the kit has no such setting, so d holds. The program run under the kit
  passes 13 of 15 probes; the two that fail call the examples of `read` and `photo set` in
  the empty working directory (W57)
- D25, package 9
  question: two files still carry the suffix `.old`, the issues the pure code and the download
  answer as data (D16). The plan removes every such file. What happens to them
  variants: (a) they keep their names; (b) they are renamed after what they hold
  choice: b, `core/issues.data.ts` and `read/issues.data.ts`
  reason: nothing about them is old once the old shell is gone, and a name that says so would
  send the next reader looking for a newer file to move to
- D26, package 9
  question: a command an answer names holds a value with a bidi or zero-width character, or a
  folder of a root with a line break, raw inside its quotes, where the old shell wrote it
  escaped. Does oriko refuse such values itself
  variants: (a) the schemas of oriko refuse such characters in every field; (b) the loss is
  taken and logged
  choice: b
  reason: every value sits in single quotes, so a copied command runs that one argument and
  nothing else: the loss is what a reader sees, not what runs. (a) would close the fields and
  leave the folder of a root open, which adx reads before any schema of oriko, so it would fix
  one case and not the cause (W56)
- D27, package 9
  question: the old answer of `oriko schema` held the byte limits and the seconds of a
  download and of a conversion as a table of their own. The schema of adx has no such table.
  Where do these facts stand
  variants: (a) nowhere, a logged loss; (b) in the references of the skill; (c) in the text of
  the field or the hint they bound, built from the constant
  choice: c
  reason: with (c) one constant holds each number, and a caller reads it where it applies; (b)
  would copy numbers into a text nobody checks
- D28, package 9
  question: the refusal the pure code and oriko's own reads answer held a kind, a step, a
  reason, a state and next steps, which only the old shell read. What stays of it
  variants: (a) all of it; (b) its issues and its cause
  choice: b
  reason: the kind of a refusal comes from the declaration of its code now, and the rest from
  adx; a field no caller reads would be tested for nothing. A system error only the person
  solves holds no issue, and its cause goes to adx whole
- D29, before adx package 1 (the build of the gaps, adx cdb7588)
  question: the adx todo item of the gap build (cdb7588) named four measurements to make
  before the gaps are built. What did they show, and what follows
  variants: none; a measurement holds or fails, and a failed one goes back to the person
  choice: 97 holds: adx refuses a field with the name of a root at load today (`DECLARATION`,
  `clashes()` in adx `command/runner.ts`), so 97 needs no new code for it. 102 holds:
  `atField` places an issue below its field with the full path, its message and its hint;
  the exported form must keep a path array, since a dotted text breaks at run time. 103
  holds: a command with `global: false` declares its own field of a global name, and the
  other commands keep the global one. 105 fails in one part: LibreOffice aborts with every
  relative `-env:UserInstallation`; fontconfig works with relative folders given
  `FONTCONFIG_PATH=.` beside `FONTCONFIG_FILE`, and LibreOffice converts in a closed
  environment of these two variables alone, leaving nothing outside its folder but a socket in
  `/tmp` when a run aborts
  reason: measured by a session of its own against the adx oriko installed (1368603), report
  in the coordinator's scratchpad, `reports/measure.md`. The package of 105 and 106 is held
  and goes back to the person; the other packages go on
- D30, before adx package 9 (decisions 105 and 106)
  question: LibreOffice aborts with every relative `-env:UserInstallation` (D29). Which way
  keeps "adx hands a handler no path"
  variants: (a) adx writes the folder of the run into the arguments itself, through a
  placeholder a handler names and cannot read; (b) no profile argument and a relative `HOME`
  inside the folder of the run; (c) a handler gets the path of the folder of its run
  choice: the person chose "measure b, else a". b was measured and fails: LibreOffice puts its
  profile below the relative `HOME`, inside the folder of the run, and aborts as with a
  relative profile URL; the person's own profile stayed unchanged (compared before and after,
  backup in the coordinator's scratchpad). So a holds. Its new name waits for the person and is
  put to them when the package of 105 starts
  reason: a and b keep the rule; c would weaken it. A relative path to its profile is what
  LibreOffice cannot take, in both forms
- D31, adx package 1 (decision 92), after the review
  question: the worker kept following a link of a folder on the way of a path while it stays
  inside the root, and refused it only at the end. What does "adx follows no link" mean for
  the parts of a path
  variants: (a) the worker's: only the last part is not followed; (b) decision 92 as written:
  no link at any part below the root, each part taken by lstat; (c) a folder link inside the
  root is followed at every place
  choice: b, with what follows from it in the same package: `exists` is true for every entry
  that stands at its place, a link and a folder included, so it never says absent where a
  write answers `ALREADY_EXISTS`; a place below a non-folder is `NOT_A_DIRECTORY` for a list, a
  `dir` field and a read alike; `walk` names every entry as `root.list()` does and enters no
  link; the hints of `NOT_A_FILE` and `NOT_A_DIRECTORY` fit every case they now cover
  reason: (b) is what 92 says, and it closes two holes the review measured: a dangling folder
  link on the way was read as a missing folder, and the commit wrote through it once something
  made its target; and a link to itself on the way was `SYSTEM_REFUSED`. (a) refuses a linked
  folder at a list and reads through it at a file, one link with two rules. 92 already states
  that it is stricter for a data folder that holds links
- D32, adx package 2 (decision 101a), after the review
  question: adx's own `NOT_IN_LIST` at `label.1` keeps the list command of `label`, while a
  handler's issue at `['label', 1]` gets none. Is one item of a field that holds a list "the
  field itself"
  variants: (a) one property in both places: the path is the field, or the field and one index
  of a field that holds a list; (b) only a path of one part, in both places; (c) leave the two
  places as built
  choice: a; a deeper path gets no list command
  reason: the source of a list field says what each item may be, so its list helps at one
  item; (c) gives one issue two answers by who raised it; (b) drops a step that holds
- D33, adx package 2 (decision 101c)
  question: an issue that the source of a field raises names the list call of that same field,
  the call that just refused (`oriko show --block` for `NO_CV`). May a step name the call that
  refused with that issue
  variants: (a) no: an issue raised by the source of a field gets no list step of that field;
  (b) keep it and let the hint say what to do
  choice: a, built with 101c
  reason: 101 says a step says only what holds; a step that repeats the refused call cannot
  get past it
- D34, oriko side of package 1 (decision 92), after the review
  question: with a link, a dangling link or a folder at `placeholder.png`, `init` wrote the CV
  and only the next build refused (W62). Take it as a loss, or refuse before the write
  variants: (a) a loss: init keeps any entry there; (b) init reads the placeholder through adx
  when one stands there, with the byte limit of a photo, and refuses with adx's refusal before
  anything is staged
  choice: b
  reason: adx already refuses every entry that is no regular file at its read, a property and
  no list; the read is of a small file and only when one stands there; the person learns of it
  at the call that would make a CV naming an unreadable photo
- D35, adx package 2 (decision 101b), after the review
  question: a refusal of a source keeps a carried value out unless its kind is `bug`, a check
  that lets any new kind pass. Keep it, or name the kinds
  variants: (a) an exhaustive switch over the refusal kinds, so a new kind fails the type
  check; (b) keep `kind !== 'bug'`
  choice: a, with the same behaviour for every kind there is today
  reason: the type checker enforces it, where (b) relies on the author who adds a kind
- D36, oriko side of package 2 (decision 98), after the review
  question: since 98 the answer of `oriko` alone depends on the folder, yet a refusal that names
  the tool alone (`oriko paint --home D`, `oriko --home D --color`) names `oriko` without
  `--home` (W67). Where is it fixed
  variants: (a) in adx, as a follow-up of 98: every step adx names for the tool alone carries
  the folders the call moved, as every other step does (decision 13), and `--version` beside a
  root option is refused as on a group, since its answer does not depend on the folder (98,
  rule 15); (b) oriko logs it as a loss and leaves it
  choice: a; a step to a group names no folder, since a group answers the same in every folder
  and 98 refuses the option there; until oriko takes the follow-up, W67 logs the case
  reason: the cause lies in adx, and both parts follow from decisions 13, 98 and rule 15
  without a new rule
- D37, adx package 3 (decision 100), after the review
  question: how far the parts of 100 reach that the worker narrowed or left open
  variants and choices, one per point: the property of a character that shows also leaves out
  `Default_Ignorable_Code_Point`, so the four Hangul fillers go as bytes (a property, no
  list); a digit stays `Nd`; a 2xx that adx cannot read is a failed request and quotes the
  server's text with its seconds, no narrowing; the server's keys in a schema problem stand
  quoted; every command line the test kit names goes through the quoting, and its finding of
  a run quotes the tool's text now; a lone surrogate becomes U+FFFD before the platform's
  UTF-8 encoder; NUL is a known limit. U+2800 stays as itself, decided by the person
  reason: each closes a case of the cause the decision names, by a property, or follows its
  text where the worker had narrowed it
- D38, adx package 3 (decision 100)
  question: the worker wrote into decision 100 that each byte stands as `\` and three octal
  digits, measured in bash, zsh and ksh, without a mark of who decided
  variants: (a) accept and mark it as the coordinator's; (b) take it out
  choice: a
  reason: it makes "its bytes" precise and holds in all three shells named; hex reads as a
  different character in ksh 93u+
- D39, adx package 4 (decisions 93 and 97), before the build
  question: the decisions give no form for a file no field names, for the entries of a list,
  for a walked entry, for the place of a root in `schema` and at the end of a message, and for a
  system error of a file
  variants and choices, the worker's recommendation each: `at` takes a field or a root, both
  required; `root.list(folder, suffix, { at, as })`, both required, the folder's `NOT_A_DIRECTORY`
  at the root; `dir(root, { as })`, a walked entry at the `dir` field by its path alone, no
  `as` on `walk`; `roots[].does` and `roots[].place` for every root in `schema`, and a message at
  a root ends ", in <folder>", without it when the call finds no folder; `SYSTEM_REFUSED` at its
  field, its message left to 94. Each is written into decision 93 or 97 as the coordinator's
  reason: each keeps both fields required and uses names adx and the decisions already have
- D40, adx package 4 (decisions 93 and 97), after the review
  question: the review found that `at` takes any word and any root, so a typo stands as a path,
  and that a root found nowhere stood at the field of a file with a list step that cannot help
  variants: (a) check `at` at run time against an allow-list before the work: the file's own
  root or a top field of the command that runs, anything else `DECLARATION`; let the type checker
  refuse another root where it needs no API change a tool notices; (b) leave `at` to the author
  choice: a; and `ROOT_NOT_FOUND` and the `NOT_A_DIRECTORY` of a root's own folder stand at the root
  for every use, written into decision 97
  reason: the system enforces the rule, not the author's discipline; an issue of the root is no
  issue of the field, and another value of the field cannot help
- D41, oriko side of package 3, after the review
  question: a combining mark and a number other than a decimal digit go as bytes since decision
  100, where the old shell wrote them raw (W69). Log or change
  variants: (a) keep decision 100 as written; (b) count `\p{M}` and every `\p{N}` as showing, as
  the old shell did, which lets more characters pass raw and so is the person's to decide
  choice: put to the person, who chose b (2026-11-29); adx builds it as a follow-up of 100, and
  oriko takes it with package 4, which closes W69
  reason: names in many scripts and decomposed accents stay readable; the risk is what a reader
  sees, a mark lying on the opening quote, never what runs
- D42, the order of the packages that remain in adx
  question: 93, 94, 96, 97 and 104 all change `files/`; how to cut them without two workers
  at the same files
  variants: (a) package 4 holds 93 and 97, package 5 holds 94, 96 and 104, one after the other;
  (b) one package per decision
  choice: a
  reason: 93 and 97 change the same API of roots and files and settle the places 94 and 96 then
  use; 104's seed per root needs the root of 96
- D43, adx follow-up of 100 (variant b), after the review
  question: U+16FE4 KHITAN SMALL SCRIPT FILLER is a mark that shows as nothing, and variant b now
  writes it raw. Narrow it out or name it
  variants: (a) name it in the known limits of decision 100 and both guides, beside U+2800;
  (b) a narrowing that takes this one code point out, which is the person's to decide
  choice: a
  reason: the person ruled the same case for U+2800 ("Nein, so lassen"); no property closes it
  without closing the vowel signs, since it is `Mn` and no Default_Ignorable_Code_Point
- D44, adx package 4, after the review of the first fix round
  question: `Root<N>` let the type checker refuse a file at another root (D40), but it refused
  correct code: a list or a choice of roots of several names no longer typed
  variants: (a) drop the name parameter, so the run-time allow-list of D40 is the one rule;
  (b) keep it and ask authors to annotate such lists
  choice: a, written into decision 93
  reason: the run-time check already refuses every wrong `at`; a type that refuses right code
  makes the author work around the rule
- D45, adx package 4, after the review of the first fix round
  question: a list's `at` was checked only when an entry was read, so a list read for its stems
  alone, or an empty one, let a wrong `at` through
  variants: (a) check it once at the list call, before the folder is read; (b) check it per entry
  choice: a, written into decision 93
  reason: the check stands where the value is used, the list call; per entry it never runs for
  an empty folder
- D46, adx package 4, what moves into package 5
  question: the review found that the start check's refusals of a root and the marker look-up in
  `moved()` are not yet placed at the root, and that a system error carries the real path of a
  root (N3)
  variants: (a) build them with 94, which rewrites the message of a system error, in package 5;
  (b) one more fix round in package 4
  choice: a
  reason: 94 changes the same messages and code; a fix now would be rewritten there
- D47, adx package 4, the second fix round
  question: does the second fix round get a review of its own
  variants: (a) no, the coordinator verifies it; (b) yes
  choice: a
  reason: it was mid-sized and named: the coordinator ran the new test of the list's `at` against
  3c979b8, where it fails, and the four checks, and the type checker shows `Root` without a name
- D48, oriko package 4, the `$try` in the two lists
  question: "Falls away" of gap 2 names the `$try` around each read in `cvs` and `profiles`, but
  decision 93 says a list that goes on past a broken file needs nothing from adx
  variants: (a) keep the `$try`, close W33 and W37 by decision 93, and mark the line of gap 2;
  (b) ask adx for a read that answers its refusal as a value
  choice: a
  reason: the decision overrides the first proposal of the gap; the refusal now stands at the
  data folder, which was the loss
- D49, oriko package 4, W70
  question: where the refusal of a CV stands that only a profile names, such as
  `oriko plan --profile p` with a broken `cvs/bad.json`
  variants: (a) at `cv`, as adx's sketch does, with a list step of `cv` that leads to
  `CV_MISMATCH`; (b) at `profile`, and at `cv` when the call names the CV with `--cv`
  choice: b, which closes W70
  reason: decision 93 places a refusal "at the field of the call that names it", and the photo of
  a profile already stands at `profile`
- D50, oriko package 4, after the review
  question: with D49, the refusal of such a CV stands at `profile`, while an issue inside it,
  such as `SCHEMA` or `PHOTO_UNREADABLE`, stands below `cv`
  variants: (a) keep issues inside the CV below `cv`; (b) move them below `profile`
  choice: a, written into the note of W70
  reason: oriko's rule in `fileOf` is that a path leads to a value in the file its first part
  names; `profile.language` would point into the profile. No list step of `cv` attaches, so it
  does not mislead as W70 did
- D51, adx package 5, the worker's forms
  question: the worker of 94, 96 and 104 chose six forms the decisions leave open: links are
  followed only on the way into a root; a write into a root that only reads; whether an entry a
  list walks counts as chosen; how `adxcheck` seeds a root; where a seed of a marker or cwd root
  goes; how `root()` and `tool()` carry the names of the roots
  variants: (a) accept them as built; (b) a variant per form
  choice: a, each written into decision 96 or 104: no link below the folder of a root; a write
  there is `DECLARATION`, kind bug; a walked entry counts as chosen; `adxcheck --seed ROOT=folder`;
  a seed of a marker or cwd root goes into the kit's working directory, `SCHEMA` without one;
  `root()` answers `Root & { name: N }` and `Tool<N>` carries the names as a brand
  reason: each closes its case by a property the type checker or the walk enforces, with no list
- D52, adx package 5, a write whose last part is a link
  question: a write never follows its last part (decision 92); what does it answer when that
  part is a link to a place outside the root
  variants: (a) `PATH_OUTSIDE`, with or without `--replace`, and a link inside keeps
  `ALREADY_EXISTS` or is replaced; (b) follow the link for a write too
  choice: a, written into decision 96, for every write whatever its field, `inFile` included
  reason: the target of the write is the link itself, which lies outside; following it would let
  a write leave the root
- D53, adx package 5, how a path is named (N3 of the review)
  question: an absolute path inside a root was named as typed in some messages and relative in
  others
  variants: (a) relative to its root everywhere adx names it (`File.rel`, messages, the answer),
  and a path outside exactly as typed; (b) as typed everywhere
  choice: a, written into decision 96
  reason: decision 97, one path is named one way, and a handler gets no path of a root
- D54, adx package 5, the walk into a root
  question: how many links the walk follows, and what a seed of a moved root does
  variants: (a) count links against `SYMLOOP_MAX` = 32, walk linearly, and refuse a seed of any
  moved root with `SCHEMA`; (b) a limit of adx's own
  choice: a
  reason: a definition, POSIX `<limits.h>`, so the walk stops where the system stops; a seed of a
  moved root would write into a folder the kit did not make
- D55, adx package 5, the fourth fix round
  question: does the fourth fix round get a review of its own
  variants: (a) no, the coordinator verifies it; (b) yes
  choice: a, by D47
  reason: it was targeted; the coordinator ran the review's probes and mutations against it
- D56, adx package 5, B2 of the review (chosen by the person)
  question: a refusal a handler catches carried the path of a root in its cause
  variants: (a) rebuild the cause from the sorted issue, and keep the original where only a bug
  answer shows it; (b) keep the original as the cause
  choice: a, written into decision 97
  reason: the person's word: it bends errors.md "Put the original error into `cause`, whole" in
  where the original stays, not in its content
- D57, oriko package 5, the code of a refused `read` source (chosen by the person)
  question: the name of oriko's own code for a source of `read` the system refuses, which no
  longer fits `PATH_REFUSED` of adx
  variants: (a) `SOURCE_REFUSED`, in the pattern of `SOURCE_NOT_FOUND`, `SOURCE_NOT_A_FILE` and
  `SOURCE_TOO_LARGE`; (b) keep `PATH_REFUSED`
  choice: a; kind fix, the old hint and paths; it serves `read` alone until decision 99 (W72)
  reason: a code of adx keeps one meaning (decision 95)
- D58, oriko package 5, the worker's questions
  question: Q1 which root takes a file the person names; Q3 which words the messages use; Q4
  whether the sources of `read` move now
  variants: Q1 (a) `files = root('files', envDir('ORIKO_FILES', '~'), { does, readOnly: true })`;
  Q3 (a) "photo", "posting", "notes file", "old CV", "placeholder photo", "icon"; Q4 (b) they stay
  on `readBounded` until decision 99, with no trick through a transform
  choice: Q1 a, does "holds the files the person names, which oriko only reads"; Q3 a; Q4 b, W45
  stays open
  reason: Q1 and Q3 use the words oriko already has; Q4, decision 99 brings the read of a source
- D59, oriko package 5, the narrower list of decision 94
  question: adx counts ELOOP, ENAMETOOLONG, EISDIR and EEXIST at `--out` as `SYSTEM_REFUSED`,
  kind ask, where oriko's list said `PATH_REFUSED`
  variants: (a) take adx's list and log the loss; (b) keep oriko's list
  choice: a, W71, kind loss; golden calls 122 and 123 gain `path: home` by decision 97 (F4)
  reason: oriko may not raise a code of adx (decision 95)
- D60, adx package 5b, a root at a fixed path (chosen by the person)
  question: how oriko reads the files it ships, the icons and the placeholder photo, with no new
  name
  variants: (a) a fixed absolute path as the source of `root()`, only with `readOnly: true`,
  built as a small adx package before the oriko part of package 5; (b) a source of a new name
  choice: a, written into decision 96: no option, `schema` shows no place, the kit reads the real
  folder and a seed of it is `SCHEMA`, a non-absolute string or a NUL is `DECLARATION`
  reason: the person's word, "Nur mit readOnly"; closes gap 6 and W39, and W11 for the icons and
  the placeholder (the fonts stay open, W74)
- D61, adx package 5b, a relative path of a root that only reads (decided, then withdrawn by the
  person)
  question: from where a relative path of a root that only reads counts
  variants: (a) from the working directory, as an exception to "relative to its root"; (b) a root
  of its own on `cwd` that only reads, so every path field stays relative to its root
  choice: first a (03976c4, d97fef7); withdrawn by the person for b, the root `here` (the
  person's name), `root('here', cwd, { does, readOnly: true })`. The exception's start of the kit
  in a root folder and its naming went with it; `schema` gets no `root` field; `..` out of the
  working directory is `PATH_OUTSIDE`; a step names the path from `/`. The withdrawn line stays
  in decision 96 as history
  reason: the person's word: no exception to a rule every path field follows
- D62, adx package 5b, a field over two roots
  question: with `here`, a picture in the working directory and one below `~` need two roots in
  one field
  variants: (a) `inFile` and `dir` take one root or a list, `inFile([here, files], { as })`;
  (b) two fields
  choice: a, written into decision 96: a relative path counts from the first root, `..` out of it
  is `PATH_OUTSIDE` unless it leads into a later root, from the real folder; an absolute path
  belongs to the first root its way leads into; in none, `PATH_OUTSIDE` named as typed; `rel`
  relative to the root it lies in; `outFile` keeps one root; a listed root the tool lacks is
  `DECLARATION` at startup
  reason: one field keeps one flag, `--file`, as before
- D63, adx package 5b, the worker's forms and the fourth fix round
  question: the worker chose no `place` in `schema` for a fixed root and a brand `sourceOf` that
  exists only as a type; and does the fourth round get a review
  variants: (a) accept the forms, and no review, by D47; (b) a review
  choice: a
  reason: the forms add no name a caller sees; the coordinator ran the round's probes and the
  mutations M1, M3 and M8 (M1 equivalent after B1)
- D64, adx package 5c, a missing file a root at a fixed path ships (B1 of the oriko review)
  question: a missing icon was `FILE_NOT_FOUND`, kind fix, at `assets`, which no call can fix
  variants: (a) adx answers a refusal at a root at a fixed path for a file or folder no field
  chose as kind bug, the install is broken; (b) log a loss and wait
  choice: a, written into decision 96; a path field keeps its kinds, a system error stays
  `SYSTEM_REFUSED`, kind ask (94); `root.list` of a missing folder there is refused
  reason: the cause lies in adx, and the agent's kind-fix loop would retry for nothing
- D65, oriko package 5, the third and fourth fix rounds
  question: do the rounds after the review get a review of their own
  variants: (a) no, the coordinator verifies them; (b) yes
  choice: a, by D47
  reason: they were named by the review; the coordinator ran the checks, the review's M12, M10
  and M11 against the new tests, which fail under each, and found the golden unchanged
- D66, adx package 6, `atField` of an issue at a root (102)
  question: `atField(code.at(root, msg), path)` kept the root, so the message still ended with
  the folder, at a field
  variants: (a) `atField` drops the root; (b) such a call is `DECLARATION`
  choice: a
  reason: the issue stands at the field alone; b refuses a use nobody needs to refuse
- D67, adx package 6, the public types of `atField` and `issueAnswer` (102)
  question: which issue `atField` takes, and what `issueAnswer` answers
  variants: (a) `atField<const P>(issue, path): Issue<P>` for any issue, `issueAnswer` typed as
  an entry of `Answer.issues`; (b) only `Issue<never>`
  choice: a
  reason: oriko's pure code raises at a place in the file and the caller places it (W41); with b
  it would carry the inner path apart again
- D68, adx package 6, the form of a read of an address (99)
  question: how `get` of a public remote answers bytes or text, and where its refusals stand
  variants: (a) `web.get(address, 'bytes' | 'text', { at })`, `at` required and a top field of
  the running command; (b) `web.get(address, { at })` answering `{ bytes, text? }`
  choice: a
  reason: the second argument stands where `get(path, Schema)` names what the answer is; every
  refusal stands at the field that named the address, as a file's at its field (93)
- D69, adx package 6, the type of a public remote (99)
  question: a public remote sends no POST, PUT, PATCH or DELETE; the worker proposed a new type
  `PublicRemote`
  variants: (a) no new name: `Remote<out Public>`, the sends of a public remote and the arm of
  either form typed `unknown`; (b) `PublicRemote`; (c) one `Remote` whose sends throw
  `DECLARATION` on a public one
  choice: a; first built with `never`, which vanishes in a union and passes for any function
  reason: no new name, and a send on a public remote does not compile; c weakens "does not
  compile"
- D70, adx package 6, fakes, the clock and messages of a remote (99)
  question: how a fake answers a redirect, what `seconds` covers, where `as` stands in a message
  choice: `reply(status, body, headers)`, header names lower-cased, no new `redirect()`; one
  clock per try across its redirects, no hop after it is spent, a try again starts a fresh one;
  "GET <address> of <as>", a later hop quoted after the first address
  reason: no new name; oriko's `downloadSeconds` measured one clock for the whole download
- D71, adx package 6, which address is public (99)
  question: the list that tells a public address from a private one
  choice: IPv4: a definition, every block of the IANA IPv4 Special-Purpose Address Registry and
  224.0.0.0/4 (IANA multicast); IPv6: an allow-list, 2000::/3 minus the blocks of the IANA IPv6
  Special-Purpose Address Registry; a name is looked up at connect and only a checked address is
  handed to Node
  reason: the security rule: a definition names its source, everything else is an allow-list;
  the check at connect closes a lookup that changes between check and request
- D72, adx package 6, the fix rounds after the first review (99)
  question: `bytes` counted only the decoded bytes (a deflate bomb read 1.9 GB in 2 s); a body
  with no content, an encoding name in capitals, `x-gzip` and raw deflate failed
  choice: `bytes` counts the raw and the decoded bytes; empty bodies read as empty, encoding
  names without case, `x-gzip` as gzip, raw deflate beside zlib; no review of their own, by D47
  reason: the coordinator re-ran the bomb and the cases and mutated each count
- D73, adx package 6b, what oriko lost at the web read (99, 90)
  question: an encoding outside the list was passed on as bytes, and no `user-agent` was sent
  choice: an encoding outside gzip, x-gzip, deflate, br, identity or none is `REMOTE_REFUSED` at
  the headers; every request sends `user-agent: <name>/<version>`; `tool({ version })` must be
  an RFC 9110 token, else `DECLARATION` (a line in decision 90)
  reason: an allow-list of encodings; a header of a value outside its form must not leave
- D74, oriko package 6, where a file a person names is read (99, 102)
  question: whether the handler makes a file handle with `inFile(...).parse` for `--posting`,
  `--notes` and `--resume` (variant A) or the files stay on oriko's `readBounded` (variant C)
  choice: C; A withdrawn before it was merged
  reason: A is a form adx's guide does not show (against D58); adx `TODO.md` #27 lets adx own
  these refusals, until then `SOURCE_*` stays (W45, W46, W49, W57, W72 open)
- D75, adx package 6c, `bytes` and the bytes off the socket (99, an Opus review of c372ad0)
  question: the count sat after Node's HTTP parser, so chunk framing passed uncounted (a 10 KB
  limit read 165 MB); counting every socket byte against `bytes` alone refuses any answer under
  a small limit, since the head counts too
  variants: (a) every socket byte from the start of the request against `bytes` plus
  `http.maxHeaderSize`; (b) against `bytes` alone, raising the lowest `bytes`; (c) from the
  `response` event, leaving 1xx runs and the first read uncounted
  choice: a, 5d6af03; the line in decision 99 and the docs follows in a round 6d after package
  7, with the other notes of that review (`?: never` on the two remote forms, the name in
  `agentOf`, tests), since those files are with the package 7 worker
  reason: every byte off the socket is bounded by two limits the run knows; the coordinator
  re-ran the probe (about 0 MB now) and mutated the count (5 tests red)
- D76, oriko package 6, the fix round after the Opus review
  question: a patch issue placed at `cv` named `oriko schema block` (was `master`); a block key
  with a dot moved from `cv.blocks.a.b` to `profile.blocks.a.b`; the guards of `issuesOf` and the
  limits of `web` had no test
  choice: the shape follows the place again, chosen where an issue is placed (`placedIn`), so no
  caller passes one; the dotted key keeps the new, right answer (W83); tests for each guard and
  limit (W84 for `schema`'s limits); no review of the round, by D47; its new names go to the
  person at the end
  reason: the coordinator re-ran both cases (`profile set` byte-equal with d5af3c7) and mutated
  the bug guard (a test turns red); the golden differs from d5af3c7 only in calls 2, 11, 111, 112
- D77, oriko package 7, the worker's choices on `program()` and `run` (105, 106)
  question: a code for a run past its time, the name of the bytes limit, one list of places or
  one per system, Windows, and where `-env:UserInstallation` stands
  choice: a timeout answers `CONVERSION_FAILED`, no `CONVERSION_TOO_SLOW`; `PDF_LIMITS.pdfBytes`
  20,000,000 stays; one list of five places for every system, Windows dropped; the profile
  argument stays first
  reason: no new name, and the old behavior is kept; 20,000,000 is decision 105's value and
  `pdfBytes` the proto's name beside `pdfSeconds`; adx refuses a path that is not POSIX at every
  start (decision 91), and CI compares the golden on Linux; LibreOffice reads `-env:` anywhere
- D78, oriko package 7, the fix round after the Opus review
  question: the install commands had left the answer of `NOT_INSTALLED`, so the skill and its
  eval 7 promised what no answer gave (B1); the link `office` of LibreOffice's own fonts was not
  needed and refused a LibreOffice without that folder; whether `FONTCONFIG_FILE` and
  `prefix="cwd"`, which two mutations left green, stay
  choice: the commands stand in the hint of `NOT_INSTALLED`, without Windows (W85); the link, its
  line in `fonts.conf` and `OFFICE_FONTS` are gone (W74); `FONTCONFIG_FILE` and `prefix="cwd"`
  stay
  reason: the hint is oriko's own text, so the skill and the eval hold again unchanged; the
  coordinator measured the PDFs without the link on macOS; decision 105 names both variables,
  and fontconfig 2.13 and later warns on a relative `<dir>` without a prefix, which adx would
  quote in `CONVERSION_FAILED`
- D79, adx package 7, the worker's questions on `program()` and `run` (105, 106)
  question: twelve points the decisions left open, among them the type of the run folder, what
  `env` takes, where a run folder may lie, which parts of `run` are optional, the root type, and
  whether a fake needs a kit variable of its own
  choice: `RunDir` stays opaque; `env` takes `runDir` parts; a run folder only at a path of
  unreserved characters; all five parts of `run` are required; `Root<out ReadOnly>`; `schema`
  lists the programs; `Program` and `Exit` are built and wait for the person (questions, Q1); no
  new kit variable, `ADX_FAKE_ORIGINS` suffices
  reason: each answer keeps decisions 105 and 106 as written and adds no name but the two types,
  which go to the person
- D80, adx package 7, the first Opus review (105, 106)
  question: three blockers (a run hung past `seconds` while a child held the pipes; signals went
  unwatched after a caught interrupt; a read-only folder of the run stayed) and nine needed fixes
  choice: the pipes are cut after the end or after `seconds`; one set of live runs, and adx
  re-sends a signal only when the tool has no listener; the removal walk makes each folder
  writable first; `fake` answers its arm by argument; program fakes get a server of their own
  kit origin; the three signals are an allow-list decided in 105; fake leaves are typed as
  places; the keys of `put` are checked together; an exit code is 0 to 255; two notes went to the
  docs, one to the log
  reason: each closes the cause, verified by the coordinator with probes and mutations; reviewed
  again on Opus
- D81, adx package 7, the second and third rounds
  question: a `once` listener of the tool or of a module such as signal-exit ran before adx's;
  the walk stopped at its first error; a listener the tool adds during a run came first
  choice: adx's listener is prepended, and prepended again on `newListener`; an error of the walk
  ends only its entry; a lock past `PATH_MAX` stands in Known limits
  reason: re-prepending closes the cause and keeps decision 105 as written, so it is the
  coordinator's call; the escape a tool's own listener takes stays as 105 decides it
- D82, adx package 6d (99), after package 7 was merged (adx 81379b8)
  question: the notes of the Opus review of 6c that waited for package 7's files
  choice: the two remote forms refuse each other's keys from any object (`?: never`); `agentOf`
  checks the name as well as the version; decision 99 gains three lines (`fake()` takes each form
  of `Remote`; an answer without content is empty in any encoding; `bytes` plus the head Node
  bounds is the bound off the network)
  reason: the coordinator re-ran build, typecheck, tests (api 481, internals 9, e2e 40) and the
  type probe from variables, which is refused; oriko 1434152 compiles on it unchanged
- D83, adx package 7, the model the worker ran on
  question: the worker of adx package 7 had started on Fable, not on Opus, and the coordinator
  had not checked it
  choice: switched to Opus before its next round; every session the coordinator starts names
  Opus at high effort, and its model is checked right after the start and before every message;
  the default model and the lean-code roles in the person's settings name Opus
  reason: the person's rule: workers and reviews run on Opus only; every round after the switch
  was reviewed on Opus
