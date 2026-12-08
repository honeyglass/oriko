# The adx naming rename: decisions, open points and the log

The live log of the rename of adx after its `design/naming.md`, and of the migration of oriko that follows it. Part 1 holds the person's decisions on the collected points and what waits for the morning; part 2 the points as the workers collected them; part 3 the log of every rename group.

# Part 1: decisions and open points


Themes: 1 public names, 2 file names, 3 German prose, 4 texts a caller reads, 5 example names,
6 test gaps, 7 outside adx, 8 internal names kept.

## Theme 1: public names still open (all eight recommendations taken)
1. `schema <list>`: the list facts are grouped, `listing: { key, fields, pageSize }`, in place of top-level `key`, `outline`, `pageSize` (fields keeps its word; `list` is not free beside `lists`).
2. `step.needs()` becomes `.requires()`.
3. `File.word` and the internal field `word` become `label`.
4. The parameter `taken` of `existing(taken)` becomes `source`.
5. D-5: the help writes `--page <cursor>` through an internal help-only placeholder (clap's `value_name`); the schema JSON does not change.
6. The probe name `'large answers'` becomes `'large outputs'`.
7. `noLanguage` stays.
8. `Laid.rel` and `Play.leaves[].rel` of the `/node` port become `path`; the internal local `path` beside them gets another name.

## Theme 2: file names (recommendation taken)
src/shapes/ → src/schemas/ (shape.ts → schema.ts, check.ts, named.ts, index.ts); src/core/shape.ts → src/core/schema.ts; src/program/fake.ts, src/remote/fake.ts, src/test/fake.ts → mock.ts; src/values/needs.ts → requires.ts; src/values/fresh.ts → existing.ts; src/steps/tell.ts → step.ts; src/core/kind.ts → action.ts; proto/needs.ts → proto/requires.ts; proto/examples/datafolder*.ts and tests/e2e/datafolder.e2e.spec.ts → datadirectory*. src/command/json.ts stays (input.ts is taken). Every reference to an old path changes in the same change (broken-references search).

## Theme 3: German prose (all 15 taken)
1 "eine/die `description`"; 2 "der Mock" stays; 3 "Ordner" → "Verzeichnis"; 4 "Antwort" for adx's answer, "Serverantwort" for a server's response; 5 "Art" → "Aktion"; 6 "Adresse" → "URL"; 7 "Formatnummer"/"Format N" → "Version"; 8 "überschreiben" → "ersetzen"; 9 "gebrochene Regel" → "nicht erfüllte Regel"; 10 "vergeben" → "vorhanden"; 11 "Auswahlwerte"/"Auswahlen" → "mögliche Werte"; 12 "Schritt/Befehl für einen Eintrag" → "Detailbefehl"; 13 "das Wort"/"die Worte" (label) → "das Label"; 14 "Version des Tools" → "Release des Tools"; 15 "Zeitlimit" and "Schemas" stay.

## Theme 4: English texts a caller or author reads (all 14 taken)
1 adxcheck "text field" → "string field"; 2 "the boolean" → "the boolean option" (codes.ts:54, argv.ts:83); 3 "error output" → "stderr" (cheatsheet.md:386, guide.md:1574, outcome.ts:77, program.api.spec.ts:333, German "Fehlerausgabe" follows); 4 "answer" for a server's response → "response" (guide.md:866, :1072, :2171 with proto/tracker/tickets/close.ts:24, cheatsheet.md:374, proto/tracker/tickets/schedule.ts:11, ticket.schema.ts:1); 5 "`next` gets the answer and the input" → "the result" (guide.md:536, :965, :1187); 6 "the output of a read without output" → "… without an output schema" (schema.ts:100); 7 "a list of N entries" → "an array of N entries" (large.ts:29, guide.md:929); 8 "broke the rule" → "did not meet the rule" (checks.ts:64, adxcheck.ts:245); 9 cheatsheet heading "Stored formats" → "Stored versions"; 10 hint "Use a code the list answers" → "Use a key the list command answers" (hello2.ts:43, guide :405); 11 guide.md:779 "Both words are required" → "Both are required"; 12 guide.md:878 "the schema of a page" → "of a listing"; 13 the timeout message keeps milliseconds; 14 "registered schema", `tool schema <name>`, "public address" (IP), "responded with", `--input <json>` stay.

## Theme 5: example names (all 11 taken)
1 check.ts:44 `friendValues` stays; the inner `const friends` (:46) that hides the outer one gets its own name; 2 refuse.ts says `languageValues` as the guide block and hello2.ts; 3 `exit(1, 'text')` → a real stderr text such as `exit(1, 'no such file')` (cheatsheet(.de).md:458, guide(.de).md:1883, proto); 4 `id()` fields named `release` say "the release id" (promote.ts:17, show.ts:11); 5 `byCode = (code: string)` → parameter `lang` (hello2.ts:27, refuse.ts:13, guide(.de).md:254); 6 ship README "a shape several of its commands read" and guide.md:929 "shows the shape" → "schema"; 7 cheatsheet(.de).md:261 shows the whole proto line with `const said =`; 8 `previous` and e2e `appPath` confirmed; 9 `example,`, `failed('…', error)`, the three `next` of cheatsheet:277 stay; 10 `Friend` twice, namespace `shared`, `SOURCE_BYTES`, `findAll(directory)` stay; 11 fixture `UNKNOWN_LANGUAGE` stays.

## Theme 6: test gaps and behavior (all 8 taken)
Later, own changes, each a todo in adx TODO.md: 1 refuse an unknown declaration key (such as the old `seconds`) as DECLARATION through an allow-list of the known keys; 2 refuse a global field named `input` or `output` at runtime too (global.ts:33 refuses it only at compile time); 3 an upper bound for a program timeout (setTimeout overflows above 2^31-1 ms, src/node/started.ts:72).
Now, with the fixes: 4 the test kit's answer schemas strict (src/test/answer.schema.ts:18, tests/utils/answer.schema.ts:24); 5 tests that `--json` is UNKNOWN_OPTION and that a field and a root `json` are accepted; 6 a test of the UNEXPECTED_VALUE text; 7 `answerShape` → `answerSchema`, "answer shape" → "answer schema" (tests/utils/answer.schema.ts, answer.ts).
Stays: 8 test command `shape` in steps.api.spec.ts:441, `new Error('the server answered')`.

## Theme 7: outside the code of adx (all 6 taken)
Now: 1 TODO.md:29 `packageFolder()` → `packageDirectory()`; 2 "folder" → "directory" in CLAUDE.md:7, CONTRIBUTING.md:20, SECURITY.md:17, :20, .github/dependabot.yml:30.
After the adx push: 3 honeyglass/skills `adx/cli/references/rules.md` (rule 1 `--json`, rule 15 "lists its actions", "names its kind", old hints, status `failed`) in its own pull request; 4 the rule lines of the adx README (:157, :159, :161) follow that text; 5 oriko in its own pull request, raising its adx pin.
Own change, a todo: 6 `@honeyglass/utils` renames `RefusalError.kind` to `action`; adx then reads `.action`, and the mixed sentences go.

## Theme 8: internal names (all 7 taken)
1 `Needed`, `neededOf`, `Taker`, `takerOf`, `Taking`, `takenOf`, `RunEnded.taken` follow `requires` and `existing`; 2 `LARGE_ANSWER` → `LARGE_OUTPUT`, `ANSWER_BYTES` → `RESPONSE_BYTES`, and "answer" for a server's response → "response" in src/remote comments and locals (outcome codes `'answered' | 'unanswered'`, type `Answered` in exchange.ts, `mockAnswer`, `{ answer: incoming }`); 3 local Zod-schema variables named `shape` → `schema` where free (input.ts:150, :176, :231, runner.ts:648); 4 `isFormatNumber` → `isVersion`, `Format` stays; 5 `pathOf(file)` → `shownPathOf`; 6 `rel` beside an absolute `path`, `Place`/`placeOf`, `Address`/`addressOf`, `jsonInput`/`withJson`, snapshot key `rel` stay; 7 `RemoteMock`, `ProgramMock`, `FileWriter` beside `Writer`, the unnamed `codes` group type, `step` hidden in tests stay.

## Rule change (the person, 2026-12-07): internal names need agreement too (variant A)
"auch intern ist es wichtig wie die benahmung ist". naming.md "Changing a Name": a new name waits for agreement, public or internal; a local name inside one function and a name that only follows an agreed one need none. no-assumptions.md:22 drops "public". In ~/src/github.com/honeyglass/nix/claude/rules/.

## New internal names asked by fixes-1 (the person agreed, 2026-12-07)
- proto/examples/check.ts:46 inner `const friends` → `all` (the project's word for every record, filtered next).
- src/node/run.ts `laid()`: the local absolute path → `absolute`, beside `const { path } = entry` (as src/files/schemas.ts:99).
- Theme 8.1 names: `Needed` → `Required`, `neededBy` → `requiredBy`, `neededOf` → `requiresOf`; `Taker = { taken(input) }` → `ExistingSource = { source(input) }`, `takers` → `sources`, `takerOf` → `existingOf`, `Taking` → `ExistingNames`; `RunEnded.taken` → `RunEnded.output`, `takenOf` → `outputOf`.
- Theme 1.5: the internal help-only field is `valueName` (clap's value_name); `--page` gets `valueName: 'cursor'`.

## Order after the fixes (the person, 2026-12-07)
Push adx after the person's yes, then oriko, then honeyglass/skills. The person: "koennen wir dann oriko genauso umsetzen wie wir adx gemacht haben. Du setzt alles um bei fragen schreibst du das in deinen log und morgen frueh gehen wir das durch."

## For the person tomorrow morning: names built without agreement (fixes-1)
- src/remote/exchange.ts:69 `type Answered` (what one try got: a response, no reach, or a refused address) → `Received`; alternative `Responded`.
- src/remote/line.ts:68 outcome `'unanswered'` (a send that went out and has no response yet) → `'pending'`; alternative `'unresponded'`.

## When CI fails tonight (the person, 2026-12-07)
1. Cause clearly in our change: fix by a worker, review, the four checks, new commit, push again; go on once CI is green.
2. Cause clearly outside (runner timeout, network): rerun exactly once; go on if green.
3. GitHub Actions billing used up: no rerun; go on with oriko on the local four checks; the log says CI did not run; the run follows tomorrow.
4. Cause unexplained, or red again after the rerun: stop; no oriko on a red adx; run id, error text and analysis into the log for the morning.
Same rule for oriko's CI.

# Part 2: the collected points


## Group 1: description
- Unsure: docs/guide.de.md:552, :659, :1436 use a neuter article with the code word ("ein `description`", "das `description`"); kept as it was. "eine/die `description`"?
- Unsure: docs/guide.de.md:257 "kann in `description` sagen, was er bedeutet": kept word for word.
- Unsure: docs/guide.md:257 "may say what it `does`" became "may have a `description`" (the old sentence used the field name as a verb; new wording is the worker's).
- Unsure: src/remote/address.ts:123, :126: the JSON entries of environment variables `{ variable, does }` became `{ variable, description }` too; section 5 does not list "variable", decision 1 says the JSON word `does` everywhere.
- Note: oriko and honeyglass/skills docs follow later, not changed.

## Group 2: schema, INVALID_INPUT
- New (internal, not exported): src/core/codes.ts:40 `invalidInput` (constant of INVALID_INPUT, camelCase like `inputTooLarge`); src/tool/setup.ts:318 `schemaNameIssues` (was `shapeIssues`; `schemaIssues` is taken in the file); src/stored/stored.ts:33 `Format.schema` (was `Format.shape`).
- Unsure 1: file and folder names `src/shapes/` (`shape.ts`, `named.ts`, `check.ts`, `index.ts`) and `src/core/shape.ts`: move to `schemas/`, `schema.ts`? (`src/tool/schema.ts`, `src/steps/schema.ts` exist). Nothing moved.
- Unsure 2: local variables holding a Zod schema: src/command/input.ts:150, :176, :231, src/command/runner.ts:648 (at :150 `schema` is in scope); input.ts:56 `const shape = Object.entries(global.shape)` taken as Zod's meaning.
- Unsure 3: tests/api/steps.api.spec.ts:441, :446: a test command named `shape` pointing at a registered schema; `schema` as a command word is a DECLARATION error. Another word?
- Unsure 4: tests/utils/answer.schema.ts:5, :23 `answerShape`, tests/utils/answer.ts:2, :4, :16 "answer shape of adx": rename to `answerSchema`?
- Unsure 5: proto/ship/README.md:204, :218 "a shape several of its commands read" (Zod schema in general): say "schema"?
- Unsure 6: docs/guide.md:929 (guide.de.md:929 "die Form") "`schema` shows the shape" of `output`: English or this thing?
- Unsure 7: new prose term "registered schema" (German "angemeldetes Schema") where the docs said "a shape": guide.md:1608 (definition), 1660-1680, 1737, 2038-2040; cheatsheet.md:275, :650 and twins; proto/examples/check.ts:1, check.types.ts:29; some comments and test names. Wanted?
- Unsure 8: German plural "Schemas"; guide.de.md:1682 "eine Form" became "ein Schema".
- Unsure 9: docs/guide.md:2040 placeholder `tool schema <shape>` became `tool schema <name>`.
- Unsure 10: tests/api/schema.api.spec.ts:47 "a copy, which is no shape" became "a copy, which is not registered".
- Note: honeyglass/skills and oriko may name SCHEMA, shapes or shape; not searched.

## Group 1, from the review
- Unsure: docs/cheatsheet.de.md:300 "`description` ist Pflicht: `schema` zeigt es mit dem Ort des Roots.": "es" treats `description` as neuter, the same question as guide.de.md:552, :659, :1436.
- Pre-existing, not of the rename: docs/cheatsheet.md:261 (and the German twin) `check(CARD[friend.kind], card, ['card'], { as: Card });` stands in no file of proto/, against CLAUDE.md.

## Group 3: mock
- New (internal, shown in an author's hover through the return types of `mock()`): `RemoteMock` (src/core/remote.ts:71), `ProgramMock` (src/core/remote.ts:73). Not exported from `@honeyglass/adx` or `/test`.
- Unsure 1: file names src/program/fake.ts, src/remote/fake.ts, src/test/fake.ts (and dist): move to `mock.ts`? Not moved.
- Unsure 2: German prose (guide.de.md:1001, 1076, 1827, 1885, 1905, 2025, 2220; cheatsheet.de.md:367, 457, 458, 466): "Fake" became "Mock", "Fake-Server" became "Mock-Server", masculine article kept ("der Mock", "einen Mock"). "das Mock"?
- Unsure 3: tests/api/remote.api.spec.ts:369 "a test that mocks the clock never ticks it, so a mock waits on no timer": Node's `t.mock` and the adx mock in one sentence.
- Note: oriko adx-workarounds.md:2706 names `ADX_FAKE_ORIGINS`; follows later.

## Group 4: timeout
- New: src/program/program.ts:27 the group is typed inline `codes: { missing: Code; failed: Code; timeout: Code }`, no type name. A named type?
- New: src/program/declared.ts:77 declaration issue "<name> has a codes.<key> that is no code made by code()" (dotted path for a code inside the group).
- New: src/program/outcome.ts:47 timeout message "<label> did not end within 120000 milliseconds and was stopped…" prints the value as written, with the unit word of the schema limits. Or convert to seconds ("within 120 seconds")?
- New: src/remote/address.ts limit issue "a has timeout 30001, and adx takes a whole number from 1 to 30000".
- Unsure: docs/guide.md:2036 "the time of one try of a request" became "the timeout of one try of a request"; guide.de.md:2036 "die Zeit eines Versuchs" became "das Zeitlimit eines Versuchs".
- Unsure (German): guide.de.md:1078 "in Millisekunden", "30.000 Millisekunden"; :1102 "nach Ablauf des Zeitlimits" for "der Sekunden"; :1499 "`codes` hält `missing`, `failed` und `timeout`, drei Codes von dir"; cheatsheet.de.md:364, :385 "in Millisekunden". ("Zeitlimit" is the German guide's word for a timeout.)
- Unsure (English): guide.md:1078 "in milliseconds", "30,000 milliseconds"; :1499 "`codes` holds `missing`, `failed` and `timeout`, three codes of yours"; cheatsheet.md:386 bullet headed "`codes: { missing, failed, timeout }`".
- Kept: `seconds` stays on 80 lines where it means time that passed ("after N.N seconds", `secondsPart`, comments on constants).
- Note: oriko and skills examples with `seconds` or top-level codes follow later.
- Review finding for the person (goes past the naming decision): an old `seconds` key on a remote or program declared through plain JavaScript or a non-literal object is ignored without an error; the limit falls back to adx's highest value (30 s for a remote) where the author set 5. src/remote/address.ts:105, :254-262; src/remote/remote.ts:23-33. TypeScript refuses the key only for a literal object. Ignoring an unknown key is older behavior; the rename turns a key authors use today into an unknown one. Variants: A (recommended) refuse every key a declaration does not know, as a DECLARATION issue at start (an allow-list of the keys, the same as rule 15 for a caller's input); B mark `seconds?: never` in the types only (catches only TypeScript literals); C leave it. Coordinator's recommendation: A, as its own change after the rename.
- Review note: `timeout: 20` written out of habit now means 20 ms; accepted by the decision. A program timeout above 2^31-1 ms overflows setTimeout in src/node/started.ts:72 (older, same bound before).

## Group 5: directory, path, location
- New: src/core/codes.ts:103 constant `notADirectory` (follows the code). src/files/roots.ts `shownLocation` (exported through src/files/index.ts, internal). proto/lintkit.ts:33 and its guide block: the example's parameter `findAll(directory: Dir, …)` and label `{ as: 'directory' }`; could also be `dir`.
- Unsure 1-5 (kept `rel` where an absolute `path` is in the same object or scope): src/files/paths.ts:46, :49 (`Found`, `Target` hold `rel` and `path`); src/files/staging.ts:48 `Staged`; in `#write`/`#update` (~147-186) `at.path` (relative) and `to.path` (absolute) now meet; src/files/handle.ts:306 `directoryAt(root, rel)`, :359 `walked(root, rel, …)`, :322 `readBytes` reads `file.path` beside `at.path` and `const path`; src/files/schemas.ts:88 `placed(…, rel, …)` (a function `path` at :116); src/program/run.ts:174 `besideOf(program, rel, at)`, :147 `laidOf`, src/node/run.ts:210-275, src/node/disk.ts:43-50, src/core/types.ts:45 (Disk port `join(directory, rel)`).
- Unsure 6: src/core/program.ts:163-173 `Laid.rel` and `Play.leaves[].rel`, reachable through the public `@honeyglass/adx/node` port (`programs.run`); the key of `put`, the same thing as `runDir`'s path; renaming collides with `path` in src/node/run.ts. Kept.
- Unsure 7: src/files/roots.ts:44, src/files/located.ts:37 internal type `Place`, `placeOf`, `places`: a `Location` would hold a field `location`. Kept.
- Unsure 8: file names proto/examples/datafolder.ts, datafolder.types.ts, tests/e2e/datafolder.e2e.spec.ts: rename to `datadirectory.*`? (path move)
- Unsure 9: German prose: guide.de.md (78 lines "Ordner"), cheatsheet.de.md (40): "Ordner" or "Verzeichnis"? Unchanged.
- Unsure 10: src/core/files.ts:104 `pathOf(file)` (path as shown, from `/` for a field of several roots) beside `file.path` (relative to the root): two meanings of "path of a file" in one file.
- Unsure 11: docs/guide.md:1365 (and de): one sentence names `issue.path` ("its `path` is `file`") and "the `path` of the file".
- Unsure 12: src/test/caller.ts:152, src/node/snapshot.ts:21 `rel` as a snapshot key (relative to the scratch directory, not a root). Kept.
- Unsure 13: repository files CLAUDE.md:7 ("## Folders"), CONTRIBUTING.md:20, SECURITY.md:17, :20, .github/dependabot.yml:30, README.md:159, :161 (rule lines from honeyglass/skills): "folder" to "directory" there too?
- Note: the test tools' own fields `--folder` became `--directory`, `--rel` became `--path`. honeyglass/skills rule texts say "folder"; oriko may read NOT_A_FOLDER, place or .rel.
- Review 5: TODO.md:29 still names `packageFolder()` in src/test/package.ts, now `packageDirectory()`; TODO.md was excluded from the rename. Fix the todo text?

## Group 6: nextCursor, output, response, result
- Unsure (row D-5): the person's answer says "the help writes `--page <cursor>`", but the help writes `--page <text>` today: src/command/help.ts:85 builds the placeholder from `takes` (`${option} <${takes}>`), and `takes` goes into the schema JSON; the guide writes `--page <cursor>` (guide.md:2051). Options: A leave it (help and guide differ); B a new field on the option, such as `value: 'cursor'`, for the help only (a new public name if listed in the schema JSON); C `takes: 'cursor'` for --page (puts a non-type word into the schema JSON). Coordinator's recommendation: B only if the help must say cursor; otherwise A with the guide changed to the help's word. Not built.
- Unsure (wording): "the server responded 503" as the row says, but "responded with" before a noun ("responded with no JSON", "responded with too much"): src/core/unmapped.ts:72, :76; src/remote/exchange.ts:223, 230, 338, 342, 347, 355, 362.
- Unsure: src/remote/line.ts:72 state label `'Answered'` became `'Responded'` (D-7 names only :74), so the list reads "Responded / Refused / Sent without a response"; guide.md:1070 follows.
- Unsure: src/tool/schema.ts:100 "the output of a read without output": "output" twice (D-8 noted it); alternative "…without an output schema".
- Unsure (not named by D-8, unchanged): src/tool/schema.ts:94 limit `list` "one array in the answer of a read without output"; src/command/fields.ts:38 step "lists the fields of the answer"; comments src/command/output.ts:2, src/command/index.ts:15, src/command/fields.ts:2, :19.
- Unsure (internal names): `LARGE_ANSWER` to `LARGE_OUTPUT`, `ANSWER_BYTES` to `RESPONSE_BYTES`? 105 internal comments and locals in src/remote/* (e.g. `{ answer: incoming }`, type `Answered` in exchange.ts, outcome codes `'answered' | 'unanswered'` in line.ts:68, `mockAnswer`) say "answer" for a server's response.
- Unsure (docs prose about server answers, unchanged): guide.md:866 ("What the server answers"), :1072 ("the answer fails the `Ticket` schema"), :2171 (= proto/tracker/tickets/close.ts:24), cheatsheet.md:374 ("the server's answer in quotes"), proto/tracker/tickets/schedule.ts:11, ticket.schema.ts:1.
- Unsure (German): "Antwort" for both response and answer; guide.de.md:1070, 1078, 2036, 2162 and cheatsheet.de.md:368 unchanged. "der Ausgabe" for the limit `output` at guide.de.md:2036?
- Unsure: guide.md:536, :965, :1187 "`next` gets the answer and the input" still says "answer" for what the parameter `result` names.
- Note: tests/api/failed.api.spec.ts:9, status.api.spec.ts:6 build `new Error('the server answered', …)` as a stand-in, no assertion reads it.
- Review 6: the test-kit probe name `'large answers'` (src/test/probes.ts:140, src/test/rules.ts:69, docs/guide.md:1989, tests/internals/rules.internals.spec.ts:22) is a name a caller sees in adxcheck's output; it checks the limit now called `output`. Rename to `'large outputs'`? Not changed.

## Group 7: type, boolean, string, label command, repeats
- New (internal): src/core/step.ts:37 `OptionType = 'boolean' | 'string' | 'number' | 'json'` replaces `Takes` (moved from command/input.ts into core/ because `TargetField` carries it); src/core/step.ts:46 `TargetField.type: OptionType` replaces `TargetField.switch: boolean`; src/command/input.ts `takesOf` became `typeOf`.
- Unsure 1: guide.md:2061 "A boolean field is an option of type `boolean`: `--strict` sets it, and it takes no value."
- Unsure 2: guide.md:2234 heading "A switch cannot be set to false by an option." became "**A boolean option only sets true.**"
- Unsure 3: cheatsheet.md:673 "A boolean field is an option of type `boolean`, without a value."
- Unsure 4 (German): guide.de.md:2061 "eine Option vom Typ `boolean`"; :2234 "**Eine boolesche Option setzt nur true.**" (replaces "Schalter"); cheatsheet.de.md:673 "eine Option vom Typ `boolean`, ohne Wert".
- Unsure 5: src/tool/text.ts:101-102 pads `hint` to the width of `command`, so both values start in one column; changes the `hint` line of every text-form example. Or `  command hello …` with one space and `hint` unchanged?
- Unsure 6: src/test/probes.ts:94, :99, :254 adxcheck texts "keep every text field a string adx checks", "no text field to probe" (asserted in tests/internals/checks.internals.spec.ts:26): say "string field"? Unchanged.
- Note: every usage placeholder that was `<text>` is now `<string>`, including `--output`, `--page`, `--fields`, `--home` (the `<cursor>` question of D-5 stays open). Readers of the help JSON key `takes` in other repositories (oriko, honeyglass/skills adx-cli-score probes) would break; not checked.
- Review 7: hint src/core/codes.ts:54 "Give the boolean without a value" and message src/command/argv.ts:83 "--strict is a boolean and takes no value" call the option "the boolean"; "Give the boolean option without a value" plainer? No test asserts the text of UNEXPECTED_VALUE (older gap).

## Group 8: stdout, stderr, exitCode
- Coordinator's choice (internal names, one thing one word): the internal `Called` of src/test/caller.ts, the e2e helper's `Ran` in tests/utils/program.ts, the test-local answer shapes' key `exit`, and `exitOf` follow to `exitCode`/`stdout`/`stderr`/`exitCodeOf`.
- Unsure 5: docs/cheatsheet.md:458 (and de), docs/guide.md:1883 (and de): the example call `exit(1, 'text')`; the parameter is now `stderr`, the placeholder value says `'text'`. Make it `exit(1, 'stderr')`?
- Unsure 6: prose "error output" for a real program's stderr: cheatsheet.md:386 ("the error output first"; row D-15 cites it), cheatsheet.de.md:386 ("zuerst die Fehlerausgabe"), guide.md:1574 (and de), src/program/outcome.ts:77, test name tests/api/program.api.spec.ts:333. The row names only the parameter. Say "stderr"?
- Unsure 7 (German): guide.de.md:1883 "…und das nach stderr schrieb" (EN "and wrote that to stderr").
- Note: tools built on adx that read `ran.exit`, `ran.out`, `ran.err` or the `kinds.*.exit` key of `schema` follow; oriko and skills not searched.

## Group 9a: FileWriter, Checked goes, PossibleValue
- Internal renames: `choicesOf` to `enumValuesOf`; src/values/ask.ts `Asked` tag `kind: 'choices'` with field `choices` to `kind: 'values'` with `values`; `isChoice` to `isPossibleValue`; DECLARATION message now "answered no possible values and no needs()".
- Example functions by the C-4 rule: `languageChoices` to `languageValues` (hello2.ts, docs; `languages` is the list command) and to `languages` in proto/examples/refuse.ts (free there); `friendChoices` to `friends`; `appChoices` to `appValues`; `envChoices` to `envValues`; `draftChoices` to `drafts`; `friendsOf` to `friendValues`.
- Unsure 1: proto/examples/check.ts:44 `friendsOf` became `friendValues`; the file then has two sources for the field `name` (`friends` and `friendValues`), and `const friends` (:46) shadows the module-level `friends`. Keep `friendsOf`, `friendValues`, or another name?
- Unsure 2: proto/examples/refuse.ts:15 says `languages` (plural free there), while the guide block it shares with hello2.ts says `languageValues`. Make refuse.ts say `languageValues` too?
- Unsure 3: docs/guide.md:257 now "A source is a function that answers the possible values. Each has a `value` and may have a `description`:"; :852 ends "answers the possible values:". Row A1-14 says the guide says "values": "answers values"?
- Unsure 4 (German): guide.de.md:257 "mit Auswahlwerten antwortet", :852 "antwortet mit Auswahlen": unchanged; worker proposes "mit den möglichen Werten".
- Unsure 5: the test kit no longer exports `Checked` and does not re-export `Tool` (an author imports `Tool` from `@honeyglass/adx`). Does "the test kit says `Tool`" mean `@honeyglass/adx/test` should export `Tool` too?
- Note: src/core/files.ts now has `FileWriter` next to `Writer` (the writes of one call), and `Writer.files` has type `FileWriter`: two near names.

## Group 9b: requires, existing, fields, verify, migrate, step, inputs/output, label
- Internal renames: brands `requirementBrand`, `existingBrand`; answer kinds `'requires'`, `'existing'`; `withVerify`/`verifyOf`/`verifyIssues`; type `Put` to `Inputs`; the internal `RunCall` keys; the key `as` of a program in the `schema` answer became `label`. Messages: "no requires()", "has apply and no verify, the call that shows what it left", "has no label, the words a message names it by", "without label", "has no at and label".
- Unsure 1 (decision needed): the method `step.needs()` of `CommandStep` (src/core/step.ts:31, :95; guide.md:548, cheatsheet.md:271, proto/hello2.ts:145) is unchanged. The JSON `requires` of a step = the required fields the step leaves open plus the fields named by `.needs()`. Rename the method to `.requires()` (one word with the JSON it fills), or keep `.needs()`?
- Unsure 2 (decision needed): the JSON key `outline` of `schema <list>` (src/command/runner.ts:482, tests/api/list.api.spec.ts:364) is unchanged: renaming it to `fields` collides with `fields` (the input fields from `helpFacts`, src/command/help.ts:40) in the same object, and the spread would overwrite them. Variants: A group the two (e.g. `fields: { input, default }` or the list facts under their own key, per the person's rule "group before a second word"); B keep `outline` for the caller (author says `fields`, caller reads `outline`: two words for one thing); C another key name. Not built.
- Unsure 3: "outline" as a concept in prose is unchanged: guide.md:23, :364, :387, :418, :1003, :1301; README.md:147; src comments and the private method `#outline()` (runner.ts:653); guide.md:388 "`fields` lists the further fields of the outline". Follows decision of unsure 2.
- Unsure 4: the imported function `step` is hidden by arrow parameters `step => step.…` in tests (list.api.spec.ts:158/166/206/273/413, roots.api.spec.ts:255/753, steps.api.spec.ts:127/182/187); also the parameter `step` of `hint()` (src/steps/hint.ts:31) and the RefusalError field `step` (tests/fixtures/tools.ts:199/250). Compiles.
- Unsure 5: "A step from `step()`" reads awkwardly: src/steps/answer.ts:53, src/steps/hint.ts:28, src/tool/setup.ts:258, guide.md:1207.
- Unsure 6: `label` of `remote` beside the tracker's input field `label` (proto/tracker/tickets/create.ts:13, proto/tracker/core/tracker.ts:6); different files, but the guide shows both near "The labels belong to a project".
- Unsure 7 (German): "vergeben" still describes `existing()` at cheatsheet.de.md:199, :279 and guide.de.md:477, :1219; English says "already exist". "vorhanden"?
- Unsure 8: the parameter `taken` of `existing(taken)` (src/values/fresh.ts:26) is unchanged; authors see it in a hover; row E-10 (group 13) puts `fresh(taken)` in the docs.
- Unsure 9: internal names unchanged: `Needed`, `neededOf` (src/values/needs.ts); `Taker`, `takerOf`, `Taking` (src/values/fresh.ts); `takenOf`, `RunEnded.taken`; the local `const taken = existing(...)` (tests/api/files.api.spec.ts:34).
- Unsure 10: file names unchanged: src/values/needs.ts, src/values/fresh.ts, src/steps/tell.ts, proto/needs.ts.
- Unsure 11: the column width of a listed answer is now computed per answer (src/command/listed.ts:16, :32), since `existing` is longer than `option`; the `existing` form reads `option    name` / `existing  ada, bob`.
- Unsure 12: "the verify" as a noun in messages and comments; "verifies with" in proto/ship/README.md:310, :316, :317.

## Group 10 (--input)
- src/tool/schema.ts:206, :258: the key `input` of `tool schema` answers is the JSON Schema of a command's input, which `--input` fills; the worker kept it as the same thing. Keep?
- src/command/runner.ts:145, tests/api/help.api.spec.ts:67,104: the help reads "`--input <json>`: the whole input as one JSON object"; "input" twice. Keep the description?
- src/core/codes.ts:8: comment "a --input that holds no JSON object"; article "a" or "an" before `--input`?
- Internal names kept: `jsonInput`, `withJson`, local `const json` (runner.ts:334, answer.ts:152), file `src/command/json.ts` (not moved). Rename to the option's word?
- A root named `json` is now allowed; no test covers it.
- Outside adx: honeyglass/skills `adx/cli/references/rules.md` (rule 1 wording) and oriko may still say `--json` for adx input.
- No test pins that `--json` is now UNKNOWN_OPTION, nor that a field or root `json` is accepted (review-10 confirmed by probes only). Add tests?
- Pre-existing, outside the rename: a global field named like an adx option (`input`, `output`) is refused only at compile time (global.ts:33), not at runtime (review-10 probe).

## Group 11 (action)
- German "Art" still names the refusal's action in about 41 lines of guide.de.md and 19 of cheatsheet.de.md (guide.de:25 "Eine Ablehnung der Art `ask`", guide.de:304 and cheatsheet.de:640 header `| Art |`, guide.de:2039, cheatsheet.de:638 "Exit-Codes und Arten"). Become "Aktion"?
- README.md:157, rule 15 line "A command group alone lists its actions." stays, because it follows honeyglass/skills rules.md (lines 39, 209). Does D-13 reach the rule text there?
- docs/guide.md:2159 "`UNKNOWN_ERROR`, with the kind it carries as its action": joins the utils field `kind` and the adx word. Acceptable?
- tests/api/values.api.spec.ts:501, :699 and src/core/failed.ts:82: "kind" (utils Refusal) beside "action" (adx issue) in one sentence.
- `kind` of `RefusalError`/`Refusal` in @honeyglass/utils stays (another repository, about 55 lines in adx read it); utils would follow by naming.md section 9 "Checked, not a finding". honeyglass/skills rules.md says "names its kind" (157-158).
- File src/core/kind.ts holds `actionOf`; move to action.ts?
- Test gap (review-11): both answer schemas (src/test/answer.schema.ts:18, tests/utils/answer.schema.ts:24) are plain z.object and strip unknown keys, so an answer that still carried `kind` beside `action` would pass; no test checks `kind` is absent. Make them strict, or add a test?

## Group 12 (rest of section 9)
- docs/cheatsheet.md:350: "not the version of the tool" became "release of the tool" (as guide.md:1790), because "version" now names the stored number; German twin still says "Version des Tools". Keep "release"?
- src/remote/address.ts:309 "is no public address", src/remote/exchange.ts:391-392 "has no public address": IP sense kept; become "URL"?
- src/core/large.ts:29 "a list of N entries", guide.md:929 "a list of more than 50 entries": follow the limit `array`?
- src/test/checks.ts:64 "N of the probed calls broke <probe>", src/test/adxcheck.ts:245 "the call that broke the rule": does A2-12 prose ("not met") cover these?
- docs/cheatsheet.md:342 heading "### Stored formats": become "versions"? Internal "format" words (`Format`, `formatsOf`, `isFormatNumber`) and the guide heading "Stored data that changes its format" kept.
- Internal identifiers kept: `Address`, `addressOf`, `publicAddressOf`, `notAddress`, `hopsFrom`/`line.hop` parameter `address`.
- German prose left: "Adresse" (cheatsheet.de 326, 366, 457, 466; guide.de 785, 803, 827, 927, 1082, 1099-1103, 1881, 2029, 2221); "Formatnummer"/"Format N"/"ältere Formate" (cheatsheet.de 67, 342-350, 653; guide.de 1740-1804, 1990, 2039, 2235); "überschrieben" (guide.de 514, 528); "gebrochene Regel" (cheatsheet.de 466, guide.de 2016, 2149).
- Outside adx: honeyglass/skills may quote the old hints ("Remove the word …", "overwrite") or the status `failed`.
- If German "Formatnummer" becomes "Version": cheatsheet.de.md:653 "und die Version jeder gespeicherten Art", guide.de.md:1740 "Dateien beider Versionen der Daten" (rename-12's wording).

## Group 13 (section 10)
- New public name: `noLanguage` (proto/hello2.ts:43, guide(.de).md:405), the constant for LANGUAGE_NOT_FOUND, after the siblings `noTicket`, `noVar`, `noRelease`, `noFinding`; alternative `languageNotFound`.
- proto/notes.ts:42, :52, :72 and guide(.de).md:1347, :1358: the constant `example` passed as shorthand `example,` to the option `example`. Keep?
- guide.md:878 (+de): "Only this command reads the schema of a page": after E-5 the type is a listing; "page" → "listing"?
- German: guide.de.md:1313, :2079, :2227 "Schritt/Befehl für einen Eintrag" where English says "detail command" ("Detailbefehl"?); guide.de.md:779, :827 "nennt das Wort", "mit den Worten" for `label`.
- guide.md:779 "Both words are required" calls `at` and `label` "words". Change?
- guide.md:2193 (+de): example call `failed('…', error)` keeps the catch variable `error`; only the signature says `cause`.
- cheatsheet.md:277 (+de): three `next`s in one line ("`after(command, next)` in the `next` of the tool … `next` gets what the `next` of a command gets"). Acceptable?
- cheatsheet.md:199: `existing(taken)` from the src parameter; src/values/fresh.ts keeps `Taker`, `takerOf`, `Taking`, `taken` and the file name. Rename the parameter in src?
- `previous` (promote, X-9) beside `Env.previous` (proto/ship/core/env.schema.ts:9) and `noPrevious`/`NO_PREVIOUS_RELEASE`: same meaning? Confirm.
- `Friend` input schema (cheatsheet.md:333, guide.md:704) near the stored `Friend` (cheatsheet.md:355, guide.md:1748), from two proto files.
- proto/ship/env/vars/set.ts:5, releases/promote.ts:5: namespace `shared` (core/issues.ts) stays beside the new `codes`. E-6 names only `codes`.
- proto/ship/releases/promote.ts:17, show.ts:11: `id()` fields named `release` still say "the release key"; X-14 covers only fields named `id`.
- proto/hello2.ts:43 (+guide :405): hint "Use a code the list answers" while the field is now `lang`; siblings say "Use a key the list command answers".
- proto/hello2.ts:27, proto/examples/refuse.ts:13, guide.md:254 (+de): `byCode = (code: string)` still hides `code()`; X-1 covered only :98.
- tests/fixtures/tools.ts:215, :232: `UNKNOWN_LANGUAGE`/`unknownLanguage` in a fixture tool; does X-18 cover it?
- tests/e2e/ship.e2e.spec.ts:16: `app` → `appPath` also renamed there (same mock path as proto/ship/tests/ship.test.ts). Confirm.
- proto/lintkit.ts:31 `SOURCE_BYTES` beside the new parameter `text` (section 10 "Checked, not a finding" keeps it).
- German twins left by the group 13 fixes: guide.de.md:1365 "nennt das Wort" (label), guide.de.md:1281 "dem Aufruf für einen Eintrag" (detail command).
- Public getter `File.word` (dist/files/handle.d.ts:40, "The file as a message names it by its word") and the internal field `word` of `NamedFile` still say "word" for the label; their comments (src/core/refused.ts:82, :92, :102, handle.ts:133, stored.ts:151) follow it. Rename to `label`?
- docs/cheatsheet.md:261 (+de): `check(CARD_BY_KIND[friend.kind], card, ['card'], { as: Card })` is part of a proto line, never a whole line (older than the rename).

# Part 3: the log per group


## Group 1: description
- Commit: d944824 (was 07865db) refactor(api)!: rename does to description (local, not pushed)
- Diff stat:  177 files changed, 1357 insertions(+), 1152 deletions(-)
- Files: 177 (README.md, dist/, docs/ x5, proto/, src/, tests/)
- Checks (coordinator): build, typecheck, test (api 479 pass + 3 todo, internals 9, e2e 42), format:check: all pass
- Review (review-1): no bugs. Finding: the message named `global`, which never had the option; message amended, commit is now d944824 (same tree as 07865db). Older miss, not of this change: docs/cheatsheet.md:261 and its German twin hold `check(CARD[friend.kind], card, ['card'], { as: Card });`, which stands in no proto file. Note: about 8 comment lines in src/ run past 100 characters (e.g. src/files/roots.ts:81-82, src/core/step.ts:109); the project has about 45 such lines.

## Group 2: schema, INVALID_INPUT
- Worker: rename-2 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-2.md
- Diff stat (working tree): 110 files changed, 612 insertions(+), 594 deletions(-)
- Checks (coordinator, before review): build, typecheck, test (api 479 + 3 todo, internals 9, e2e 42), format:check: all pass
- Review (review-2): no bugs; one leftover: the @example of src/core/shape.ts:28 said `unknownKeysIn(shape, value)`; fixed by rename-2.
- Checks (coordinator, after the fix): build, typecheck, test (api 479 + 3 todo, internals 9, e2e 42), format:check: all pass
- Commit: cd972ec refactor(api)!: rename shapes to schemas and SCHEMA to INVALID_INPUT (local, not pushed); 110 files changed, 615 insertions(+), 597 deletions(-)

## Group 3: mock
- Worker: rename-3 (done)
- Diff stat (working tree): 114 files changed, 952 insertions(+), 951 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-3): no findings (env variables: one constant each in src/core/kit.ts, all readers and writers use it; `'mock' in result` keys consistent)
- Commit: df8c4df refactor(test)!: rename fake to mock (local); 114 files changed, 952 insertions(+), 951 deletions(-)

## Group 4: timeout
- Worker: rename-4 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-4.md
- Diff stat (working tree): 38 files changed, 183 insertions(+), 177 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-4): no unit bug. Findings: (1) an old `seconds` key is ignored silently, goes to the person (collected.md); (2) two comment lines in src/program/outcome.ts past 100 characters, fixed by rename-4.
- Checks (coordinator, after the fix): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Commit: 63f5a96 refactor(api)!: rename seconds to timeout in milliseconds (local); 38 files changed, 193 insertions(+), 187 deletions(-)

## Group 5: directory, path, location
- Worker: rename-5 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-5.md
- Diff stat (working tree): 234 files changed, 2483 insertions(+), 2416 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-5): no bugs. Notes: TODO.md:29 names `packageFolder()`, now `packageDirectory()` (TODO.md is excluded; for the person); the cheat sheet block `check(CARD[friend.kind], …)` missing in proto/ is older.
- Commit: f417f07 refactor(api)!: say directory, path and location for files and roots (local); 234 files changed, 2483 insertions(+), 2416 deletions(-)

## Group 6: nextCursor, output, response, result
- Worker: rename-6 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-6.md
- Diff stat (working tree): 53 files changed, 239 insertions(+), 227 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Not built: D-5 help placeholder `--page <cursor>` (collected for the person)
- Review (review-6): no behavior bug. Gaps fixed by rename-6: test title remote.api.spec.ts:1126 and the titles about server responses in remote and network specs say "response"; comments src/tool/through.ts:23, src/remote/line.ts:10 follow the labels; guide.md:1080 and cheatsheet.md:365 say "response". Probe name 'large answers' goes to the person.
- Checks (coordinator, after the fixes): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Commit: 4b71b35 refactor(api)!: say nextCursor, output, response and result (local); 56 files changed, 264 insertions(+), 252 deletions(-)

## Group 7: type, boolean, string, label command, repeats
- Worker: rename-7 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-7.md
- Diff stat (working tree): 41 files changed, 204 insertions(+), 196 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-7): no bugs; one wording note (the hint and message call the option "the boolean") goes to the person.
- Commit: 42a474f refactor(api)!: say type, boolean and string for what an option takes (local); 41 files changed, 204 insertions(+), 196 deletions(-)

## Group 8: stdout, stderr, exitCode
- Worker: rename-8 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-8.md
- Diff stat (working tree, first pass): 55 files changed, 459 insertions(+), 406 deletions(-); checks (coordinator) all pass
- Coordinator extended the group to the internal names of the same thing (Called, the e2e helper's Ran, test-local `exit` keys, exitOf); worker running again before the review
- Extension done by rename-8: Called, the e2e helper's Ran, test-local `exit` keys, `afterAnswer` and the adxcheck e2e helper, exitOf to exitCodeOf, the header of src/test/run.ts, the parameter `out` of `answerIn` and `codeOf`; src/test/program.ts:224-226 now maps the real program's `{ exit, out, err }` explicitly into `{ exitCode, stdout, stderr }`.
- Diff stat (working tree): 81 files changed, 913 insertions(+), 810 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-8): no findings (the explicit mapping in src/test/program.ts:224-226 and the `captured()` reads in caller.ts and run.ts are right; no vacuous comparison).
- Commit: f14fdfb refactor(test)!: say stdout, stderr and exitCode for what a call left (local); 81 files changed, 913 insertions(+), 810 deletions(-)

## Order after the groups (the person, 2026-12-07)
- First the collected points are decided and fixed, then adx is pushed; oriko follows only after that, in its own repository by pull request.

## Group 9a: FileWriter, Checked goes, PossibleValue
- Worker: rename-9a (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-9a.md
- Diff stat (working tree): 67 files changed, 244 insertions(+), 239 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Review (review-9a): no bugs; three style findings fixed by rename-9a (code marks in proto/ship/README.md:68, alphabetical import order in four places, two comments rewrapped).
- Checks (coordinator, after the fixes): all pass
- Commit: fad74cf refactor(api)!: rename Files to FileWriter and Choice to PossibleValue (local); 67 files changed, 249 insertions(+), 244 deletions(-)

## Group 9b: requires, existing, fields, verify, migrate, step, inputs/output, label
- Worker: rename-9b (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-9b.md
- Diff stat (working tree): 196 files changed, 1365 insertions(+), 1274 deletions(-)
- Checks (coordinator, before review, after the worker's last edit): all pass (api 479 + 3 todo, internals 9, e2e 42)
- Not built: the JSON key `outline` (collides with `fields` in the same object) and the method `step.needs()`; both collected for the person
- Review (review-9b): no bugs; four places still say `as` for the option now `label` (roots.api.spec.ts fixture `blankAs` and test name :1257, remote.api.spec.ts:954 test name, proto/notes.types.ts:45 comment); sent to rename-9b for fixing. Report /private/tmp/claude-501/s/064340283291/scratchpad/rename/review-9b.md
- Fixes by rename-9b: the four places say label (roots.api.spec.ts `blankLabel`/'blank-label' and test name :1257, remote.api.spec.ts:954, proto/notes.types.ts:45); its second grep found no other `as` for this option (the `as` of check() stays, as groups.md says)
- Checks (coordinator, after the fixes): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-9b-fix.log
- Commit: 710cea3 refactor(api)!: say requires, existing, step and label in the author API (local); 196 files changed, 1372 insertions(+), 1281 deletions(-)

## Group 10: --json becomes --input
- Worker: rename-10 (done); decision 17, rows D-2, D-3; report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-10.md
- Diff stat (working tree): 66 files changed, 233 insertions(+), 228 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-10.log
- Review (review-10): no bugs; one prose finding (guide(.de).md:2070, `input` means the reserved field and then the declaration key in one bullet), sent to rename-10. Probes confirmed: field `input` refused at compile time and runtime, field and root `json` accepted, `--json` is UNKNOWN_OPTION, `--input -` works. Report review-10.md
- Fix by rename-10: guide.md:2071 "at the command's `input`", guide.de.md:2071 "am `input` des Befehls"
- Checks (coordinator, after the fix): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-10-fix.log
- Commit: c446c63 refactor(api)!: rename --json to --input (local); 66 files changed, 233 insertions(+), 228 deletions(-)

## Group 11: kind of a refusal becomes action
- Worker: rename-11 (running); decision 19, rows D-12, D-13
- Worker done (first pass); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-11.md. It had moved src/core/kind.ts to action.ts; coordinator asked it to move it back (no group moves files) and list the name
- File moved back by rename-11 (src/core/kind.ts holds Action and actionOf); its full checks pass
- Diff stat (working tree): 93 files changed, 446 insertions(+), 431 deletions(-) (54 outside dist)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-11.log
- Review (review-11): no bugs; the utils `kind` / adx `action` boundary holds (one answer builder, writes only `action`). Two leftovers sent to rename-11: tests/fixtures/lookalike.program.ts:13 `kind: 'bug'`, tests/api/paths.api.spec.ts:1203 helper `kindOf`. Report review-11.md
- The person (2026-12-07): no pipeline; groups stay sequential (worker, checks, review, fixes, commit), as before
- Fixes by rename-11: lookalike.program.ts:13 `action: 'bug'`, paths.api.spec.ts helper `actionOf` (an earlier `\b` in macOS sed had left it)
- Checks (coordinator, after the fixes): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-11-fix.log
- Commit: 19309a8 refactor(api)!: rename the kind of a refusal to action (local); 94 files changed, 451 insertions(+), 436 deletions(-)

## Group 12: the rest of section 9
- Coordinator checked sections 2 to 8: every row whose answer is a change was built by groups 1 to 11 or belongs to group 13 (UNKNOWN_ERROR → INTERNAL_ERROR, row C-2)
- Worker: rename-12 (done); rows A1-1, A1-3, A2-5, A1-4, A1-5, A1-6, A1-7, A1-8, A1-9, A2-7, A2-12, B-1; report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-12.md
- Diff stat (working tree): 103 files changed, 509 insertions(+), 514 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-12.log
- Review (review-12): no bugs; `not met`, SERVER_REFUSED and the limit `array` reach every reader. Four wording findings sent to rename-12: stored/checks.ts:37 message, cheatsheet.md:653 "versions", guide.md:1740 "both versions", network.ts:96 and network.api.spec.ts:411 "a url that is no URL". Report review-12.md
- Fixes by rename-12: stored/checks.ts:37 "the key adx writes the version under", cheatsheet.md:653 "the version of each stored kind", guide.md:1740 "both versions of the data", network.ts:96 and network.api.spec.ts:411 "no well-formed URL"; German twins left (they say "Formatnummer"/"Formate", decided with the German prose question)
- Checks (coordinator, after the fixes): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-12-fix.log
- Commit: 18a59fe refactor(api)!: say SERVER_REFUSED, URL, spec, not met and array (local); 103 files changed, 511 insertions(+), 516 deletions(-)

## Group 13: section 10
- Worker: rename-13 (done); report /private/tmp/claude-501/s/064340283291/scratchpad/rename/report-13.md; rows C-2, C-3, C-5, C-6, E-2 to E-7, E-9, E-10, E-12, X-1, X-3, X-4, X-5, X-6, X-9, X-14, X-16, X-18; check-only C-4, E-1, X-10 (9a), E-11, X-19 (6)
- Diff stat (working tree): 67 files changed, 262 insertions(+), 259 deletions(-)
- Checks (coordinator, before review): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-13.log
- Review (review-13): no behavior bug; INTERNAL_ERROR reaches every code list; e2e hello2/ship pass. Six findings sent to rename-13: cheatsheet(.de).md:212 block not in proto (`code` → `lang`), guide.md:1365 "names the word", guide.md:1281 and src/list/index.ts:5 "one item", "its word" for label in tests and src comments, sorted order of internalError/serverRefused, hello2.types.ts:65-70 old field `code`. Report review-13.md
- Fixes by rename-13: cheatsheet(.de).md:212 `lang`, guide.md:1365 "names the label", guide.md:1281 and src/list/index.ts:5 "detail command", "its word" → "its label" in tests and src comments (plus shape.ts:284, files/index.ts:11, handle.ts:66, :266, :381), sorted lists (internalError, serverRefused, notADirectory, Friend), hello2.types.ts:66-70 `lang`/`lnag` (the @ts-expect-error still fires)
- Checks (coordinator, after the fixes): all pass (api 479 + 3 todo, internals 9, e2e 42); log check-13-fix.log
- Commit: b944447 refactor(api)!: say INTERNAL_ERROR and the example names of section 10 (local); 85 files changed, 309 insertions(+), 306 deletions(-)

## All groups done (2026-12-07)

# Part 4: oriko

- The person (2026-12-07): oriko is migrated with the same roles as adx (coordinator, Opus worker per group who fixes its own review findings, one fresh read-only Opus reviewer with effort high, the coordinator repeats every check), on a branch with a pull request, never merged by the coordinator.
- The person (2026-12-07): the oriko README gets a section "Built with" that points to adx, the counterpart of "Used by" in the adx README (README.md:173-177): the same form, an icon, the bold link and two sentences on what adx does for oriko. The heading "Built with" is decided; the text waits for the person's yes in the morning.

# Part 5: the fix round in adx (worker fixes-1)

- First pass (20:10): themes 1 to 8 built except the names it had asked about; all four checks pass (api 483 with 480 pass and 3 todo after a new json test; internals 9; e2e 42); the 16 moves are done with `git mv`. Report saved at the coordinator's scratchpad `rename/report-fixes-1.md`.
- The coordinator sent the agreed names and these leftovers of the same cause: "answer" for a server's response at guide.md:803, :1881, :2158, :2196, :2224, :2225, cheatsheet.md:364; "answer shape" at guide.md:24, :2239 and src/test/answer.schema.ts:10; `StepParts.needed` → `required` (follows `.requires()`); guide.de.md:257 says what the English says.
- For the person tomorrow: `src/node/serve.ts` keeps `answer: Answer` (outside src/remote, not named by 8.2). Rename to `response`?
- Kept by the worker on purpose: the word "outline" in prose and `#outline()` (only the JSON key changed); "vergeben" at cheatsheet.de:677 and guide.de:2071 (option names that are taken, not `existing()`); "1xx-Antwort" at guide.de:1078 (an HTTP term); "öffentliche Adresse" and guide.de:1554 (the English says "address" there). The German says "Ergebnis" for `result`, a word new to the guide, and "Große Ausgaben" for the probe 'large outputs'.
- Later passes (20:13-20:18): the agreed names built (`all`, `absolute`, `valueName`, theme 8.1 names, `RunEnded.output`/`outputOf`); the leftovers built; guide.md:24 "One answer shape" put back (ordinary English).
- For the person tomorrow, names built without agreement: `Received` (src/remote/exchange.ts:69; alternative `Responded`; note: the agreed key `{ response: … }` holds a `Received`, which can be `Unreached`); `'pending'` (src/remote/line.ts:68, :74, :239; alternative `'unresponded'`); `outputFrom` with its local `output` (src/node/run.ts:158, :228, was `takenFrom`; follows `RunEnded.output`; alternative keep `takenFrom`); the local `existing` (src/values/ask.ts:58-59, was `taker`; alternative `existingSource`).
- Coordinator: TODO.md old paths updated (#29 `src/remote/mock.ts`, #10 `proto/requires.ts`).
- Checks (coordinator, 20:20): all four pass (api 480 + 3 todo, internals 9, e2e 42). Review: running (review-fixes).
- Review (review-fixes, 20:26): no behavior bug; theme 2 moves clean (no old path left, package.json exports untouched, dist equals the build), the strict answer schemas refuse no valid answer, `--help`/`schema` JSON unchanged. Sent to fixes-1: `.needs` leftovers (cheatsheet(.de):280, guide(.de):1225, hello2.types.ts:77), German grammar (guide.de:675, :2215, :2040, :1232, cheatsheet.de:693), src/test/index.ts:6 "a response with a status", schema.ts:94 "without an output schema", sorted lists, lines over 100 characters, help.ts:83 `field.type` passed twice. Full review: the coordinator's scratchpad `rename/review-fixes.md`.
- For the person tomorrow, from review-fixes:
  - "listing" now means two things a reader meets in the guide: a page of items (`Listing<T>`, guide.md:878 "the schema of a listing", decision 4.12) and the list facts of `schema <list>` (`listing: { key, fields, pageSize }`, decision 1.1, guide.md:2040). Variants: A rename the group of 1.1 (such as `listFacts`; `list` meets `lists`); B put 4.12 back to "the schema of a page"; C keep both. Coordinator's recommendation: B, since the page a list handler answers is what `Page`/`Listing` already name, and the group keeps the word the person chose.
  - src/remote/exchange.ts: `response` names the schema of the response (parameter of `send`, from the public `api.get(path, response, …)`) and the response itself (`{ response: incoming }`, decision 8.2) in one function; likewise `fetched(remote, url, response, options)` where the parameter is `'bytes' | 'text'`. Rename the key or the local (such as `incoming`)?
  - src/core/cause.ts:5 `HttpAnswer` ("the answer of a server"): `HttpResponse`?
  - German "`label` ist das Wort für …" (cheatsheet.de.md:305, guide.de.md:779, :1233, :1335, :1494) mirror the English "the word for"; does 3.13 reach them?
  - src/node/run.ts: `path` is the relative path in `laid()` but the absolute path in `outputFrom()`, where `rel` is the relative one (result of 1.8 and 8.6).
- Fixes by fixes-1 (20:29): all seven review findings; guide.de.md:1232 back to "Er" (the subject is the root from a marker); help.ts:83 passes `field.type` twice on purpose (the type stands for the value name of a field; the parameter is now named `valueName` with a comment).
- Checks (coordinator, 20:31): all four pass (api 480 + 3 todo, internals 9, e2e 42); blocks.py finds every block.
- Commits: 3b3a018 refactor(api)!: settle the names the rename left open (229 files, 40 renames detected); 1b633e1 docs(todo): add the changes the rename reviews left for later.
- Push: adx main 7ce5c70..1b633e1 (16 commits), 2026-12-07 20:31. CI run 47912450798: success (checks on ubuntu-latest), 2026-12-07.

# Part 6: the migration of oriko

- Worker: oriko-1 (Opus), brief at the coordinator's scratchpad `rename/oriko-brief.md`: branch `adx-rename` from main, pin raised to adx 1b633e1, every use of the adx API renamed, README section "Built with".
- The person (2026-12-07): after oriko's migration and its follow-up work, adx moves onto the layout of `~/.claude/rules/ecmascript/layout.md` (adx TODO #37, order added there), and oriko follows it too where it still differs; lean-code-next is already built that way. The coordinator adds the oriko item to oriko's TODO.md once oriko-1 is done, so the two edits do not meet in the worker's tree.
- oriko-1 done (20:59): 72 files, +2154/−2047, two new icon files `brand/icons/package*.svg` (Lucide `package`, fetched from lucide-static 1.69.0 on unpkg); report at the coordinator's scratchpad `rename/report-oriko-1.md`.
- Checks (coordinator): `pnpm readmes` passes. `pnpm test` failed twice in the repository with 2 failures, both the conformance probe "dry runs": "`oriko build --input '{"out":"cv.docx"}' --dry-run` changed .git in the working directory of the test". Cause found: a process outside the tests changes oriko's `.git` about every 10 seconds (watched for 60 s with no test running; likely a tool that polls `git status`), and the kit watches the top of the working directory, `.git` included. In an rsync copy of the repository that nothing watches, `pnpm test` passes: 329 tests, 325 pass, 0 fail, 4 todo; tstyche 17 of 17. The conformance test alone passes in the repository too.
- For the person tomorrow: should adx's test kit leave `.git` out of what it watches in the working directory, so an editor or terminal that polls git cannot fail the dry-run probe? (adx src/test, the watch of "the top of the working directory of the test"). Which tool polls oriko's `.git`?
- Review (review-oriko): no blocker; units, program codes, `inputs`/`output`, `.requires()`, list `fields`, tests (no assertion weakened) and behavior.json (only adx's renamed words and texts, plus the `listing` group) are clean; "Built with" has the form of "Used by", the SVGs are well formed and carry the Lucide ISC header like the others. Findings sent to oriko-1: the folder/directory split (F1), `outline` in cv/list.ts:9 and profile/list.ts:9, "address" for oriko's credits URL and pdf/convert.ts:34, "shape" of google.json in tools/, docs/cli.md:34-35 "what it takes … needs it", two table rows out of alignment.
- For the person tomorrow, the folder/directory split in oriko: the coordinator chose, for tonight, "folder" only for a folder of the code layout (as layout.md uses the word) and "directory" for every other directory on disk (data, home, temp, cache, clone target, checkout, system fonts). Alternative: "directory" everywhere, as adx did in its own CLAUDE.md and CONTRIBUTING.md (theme 7.2). Identifiers kept: locals named `folder` (tests/api/stale.api.spec.ts, gws.api.spec.ts, tools/baselines/*.ts) and the eval placeholder `DATA_FOLDER` (evals.json:6-42), which an outside harness may substitute.
- Fixes by oriko-1 (21:16): F1 to F6 as sent; it also changed .github/dependabot.yml:30, SECURITY.md:17, :20, examples/README.md:16, :49, tests/README.md:28, tools/baselines/stale.ts:8, :24, :52, and the open TODO items #34 and #31 by the same definition; SKILL.md:171 reworded ("the user names another directory") to keep the table width.
- Checks (coordinator, 21:20): `pnpm readmes`, `pnpm typecheck`, `pnpm run format:check` pass. `pnpm test` in the repository: 323 pass, 2 fail, both only the dry-run probe "changed .git" of the watched repository (see above); in a fresh rsync copy: 329 tests, 325 pass, 0 fail, 4 todo, tstyche 17 of 17.
- oriko TODO #35 gained the order: after this migration and its follow-up, together with adx TODO #37.
- Commit on branch adx-rename: 2bc9a83 refactor!: follow the renamed adx (89 files plus the two icons).
- Commit on branch adx-rename: 7854b73 docs: log the adx rename and the open points (this file, as it stood then; later lines are uncommitted).
- Push of adx-rename failed twice (2026-12-07, about 21:25): `sign_and_send_pubkey: signing failed for RSA "~/.ssh/id_rsa_github_home_serkan.pub" from agent: agent refused operation` and `Permission denied (publickey)`. The adx push at 20:31 went through with the same key, so the SSH agent now refuses, likely waiting for a confirmation on the machine. The coordinator did not go around it through another access (such as the gh token over https). The branch is committed locally only; the pull request is not opened, and oriko's CI has not run.
- For the person in the morning: unlock the SSH agent, then `git -C ~/src/github.com/honeyglass/oriko push -u origin adx-rename` and open the pull request (title "refactor!: follow the renamed adx", body = the message of 2bc9a83), or let the coordinator do it.

# Part 7: for the person in the morning, in short

1. Push oriko's branch adx-rename and open its pull request (the SSH agent refused at night).
2. Names built without agreement (adx): `Received`, `'pending'`, `outputFrom`, the local `existing` in ask.ts (Part 5).
3. Points from review-fixes (adx): "listing" with two meanings (recommendation B), `response` twice in exchange.ts, `HttpAnswer`, the German "`label` ist das Wort für …", `path` in node/run.ts (Part 5).
4. `src/node/serve.ts` `answer: Answer` (Part 5).
5. oriko: names built without agreement (pdfTimeout, downloadTimeout, storedParsed, SCHEMAS, schemaAt, cvValues and its siblings, exitCode in call(), "data directory", the icon `package`), the "Built with" text, the folder/directory split, the locals `folder` and `DATA_FOLDER` (Part 6 and the coordinator's scratchpad `rename/report-oriko-1.md`).
6. adx test kit: leave `.git` out of the watched working directory, so a tool that polls git cannot fail the dry-run probe (Part 6).
7. Then: honeyglass/skills `rules.md` (theme 7.3) and the adx README rule lines (7.4); later adx TODO #37 and oriko #35 (layout), ~/TODO.md #112 (utils `kind`) and #113 (readmes everywhere).

# Part 8: oriko-1, names used without agreement and unsure places (copied from its report)


Each name below has one alternative and what the search found.

- **`pdf/limits.ts:10` `pdfTimeout` (ms)** and **`read/limits.ts:14` `downloadTimeout`**. Alternative: `pdfMilliseconds` / `downloadMilliseconds`. Search: only `TIMEOUT_MS` in `tests/utils/behavior.ts:39`, plus adx's `timeout` option.
- **`core/load.ts:118` `storedParsed`** (was `storedShape`). Alternative: `storedValid`. Search: no other exported `*Parsed`; only `parsed` locals (`core/check.ts:28`, `core/load.ts:119`).
- **`core/issues.ts:131` `SCHEMAS`** (was `SHAPE`). It is plural because it holds two schemas, and that keeps it clear of the old code name `SCHEMA`. Alternative: `STORED_SCHEMAS`. Search: adx's `schemas` option in `cli/oriko.ts`.
- **`core/issues.ts:165` `schemaAt`**. Alternative: `schemaOf`. Search: nothing else is named `schema*` there.
- **`core/sources.ts:16`, `:18`, `:29` `cvValues`, `profileValues`, `blockValues`**, and **`profile/show.ts:41` `shownValues`**. Alternative: `cvPossibleValues` and so on. Search: adx's guide uses `languageValues`. oriko's `cvNames` and `profileNames` in `core/home.ts` are plain name lists, a different thing.
- **`exitCode` in `call()` (`tests/utils/cli.ts:81`) and in the behavior record (`tests/utils/behavior.ts:258`)**, and the record field `{ directory: true }` (`:248`). Alternative: keep `exit` and `folder`. Search: the value comes from spawnSync's `status`.
- **"data directory"** in user-visible messages, such as `core/load.ts:183` "The data directory holds no CV", and the folder/directory split from section 2. Alternative: "directory" everywhere, including the repository folders, as adx did in its own `CLAUDE.md` and `CONTRIBUTING.md`.
- **Icon `brand/icons/package*.svg`**. Alternative: reuse `puzzle`. The person should also read the "Built with" wording and its place.
- **Unsure places:**
  - The limit texts keep "seconds" by dividing the milliseconds (`cli/build.ts:67`, `read/documents.ts:32`).
  - "address" → "URL" also covers the CV link message `core/cv.schema.ts:37` ("Expected an https:// URL"), which is not an adx text.
  - "still requires" in `docs/cli.md:24` and `:130`.
  - "an invalid input" in `SKILL.md:227`.
  - "values of any form" in `core/issues.ts:152`.
- **Test-local names (no agreement needed):** `issueOf`, `invalid`, `expected`, and the locals `requires` and `action` in `run.api.spec.ts`.


# Part 9: the decisions of the morning (2026-12-08)

- Point 1: oriko pushed, pull request #14, CI run 47985690008 success.
- Point 2: the person keeps the four adx names `Received`, `'pending'`, `outputFrom` and the local `existing`.
- Point 3.1: variant B, guide.md:878 (and guide.de.md) says "the schema of a page" again; the group `listing` of 1.1 stays.
- Point 3.2: variant A, the schema parameter of the remote calls becomes `schema` (as in Zod and zod-fetch), the `'bytes' | 'text'` parameter of `Web.get` and `fetched` becomes `responseType` (as in XHR and axios); the key `response` of 8.2 stays.
- Point 3.3: `HttpAnswer` and `isHttpAnswer` become `HttpResponse` and `isHttpResponse` (src/core: cause.ts, status.ts, unmapped.ts), and their comments say "response".
- Point 3.4: variant A, the German "`label` ist das Wort für …" sentences stay; they mirror the English "the word for".
- Point 3.5: variant A, src/node/run.ts says `path` for every relative path and `absolute` for the absolute one (outputFrom, placeIn, wayIn and the lambdas); `rel` leaves the file. src/files/paths.ts stays.
- Point 4: variant A, src/node/serve.ts says `type Responder` and `responder` for `Answer` and `answer`.
- Point 5.1: variant A, oriko keeps `pdfTimeout` and `downloadTimeout`.
- Point 5.2: `storedParsed` becomes `parseStored` (Zod's verb; the person found the double "-ed" odd).
- Point 5.3: variant A, `SCHEMAS` stays.
- Point 5.4: variant A, `schemaAt` stays.
- Point 5.5: variant A, core/sources.ts exports `cv`, `profile` and `block`, imported as `import * as source`, so a command says `values: { cv: source.cv, profile: source.profile }`; the local `shownValues` in profile/show.ts becomes `shown`.
- Later (found at 5.5): adx guide.md:270 `values: { lang: languageValues }` breaks the rule "The Name Carries It" (the rule itself names `values: { lang: languages }`).
- Point 5.6: variant A, `exitCode` and `{ directory: true }` stay.
- Point 5.7: variant A, the split stays: "folder" only for a folder of the code layout (as ~/.claude/rules/ecmascript/layout.md says), "directory" for every other directory on disk, "data directory" in the messages.
- Point 5.8: variant A, the locals and parameters `folder` in tests/ and tools/baselines/ become `directory`, and the eval placeholder `DATA_FOLDER` becomes `DATA_DIRECTORY`.
- Point 5.9: variant A, the icon `package` stays.
- Point 5.10: the "Built with" text at README.md:196 stays as it is.
- Point 5.11: the five unsure places of Part 8 stay (seconds in texts for people, "URL" in core/cv.schema.ts:37, "still requires", "an invalid input", "values of any form").
- Point 6: variant A, the adx test kit leaves `.git` out of the top of the working directory it watches (src/node/snapshot.ts), with a comment that names git as the source; the program that changes oriko's .git every ~10 s is still unknown.
- adx group of the morning, review (review-morning-adx): no high or medium finding; four low text findings, `GIT` becomes the inline literal, src/core/remote.ts:8-9 "answer" of a server becomes "response" (4.4); `RESPONSE_TYPES` follows `responseType`; the person chose `polling` for the fixture `polled`.
- Later (from review-morning-adx): tests/api/status.api.spec.ts:5-6,17 test-local `answered`, "the server answered", "no answer"; exchange.ts `fetched` `@param at` names a parameter that is `options` (older).
- Later (from morning-adx): code names that still say "answer" for a server's response: `answer`, `answered`, `answerTo` in src/node/network.ts (:27, :99, :119-150), `answer` in src/program/served.ts (:84-91, :116-132). The PastLimit message at network.ts:200 follows 4.4 now ("the response is past the limit of the request").
- adx commits: 551cbc8 refactor(api): settle the names the morning review decided; 789286e docs(todo): place the layout move right after the oriko migration. Checks (coordinator): all four pass (api 480 + 3 todo, internals 9, e2e 42); the block check gives the same output as before. Pushed 1b633e1..789286e, CI run 47991119933 success.
- nix 506ba40 pushed (74f5b03..506ba40).
- oriko group of the morning, review (review-morning-oriko): no behavior bug, no old name left; `source` meant two things in read/documents.ts, so the person chose the namespace `lists` (all 10 callers); the local `quoted` goes back to `source`; the test CV `foldercv` becomes `directorycv` (follows 5.8); the shadowing in core/sources.ts stays.
- oriko commit: e5dd4e0 refactor: settle the names the morning review decided. Checks (coordinator, in the repository): readmes, typecheck, format pass; pnpm test 329 tests, 325 pass, 0 fail, 4 todo, both "dry runs" probes pass; tstyche 17/17.
