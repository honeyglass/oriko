# edit/

The commands that change a master CV, one small step at a time.

Instead of editing the JSON file by hand, a person or an agent changes one thing per call: a
block such as a job, an item inside a block such as a bullet or a skill, a contact line, or the
CV's own fields such as its language, pages and person. Each change is checked before it is
written, and the answer names the file, what changed in it, and whether the CV still fits its
pages, with the profile, when `--profile` names one. A change that leaves the CV as it is writes
nothing and says `unchanged`.

Small, checked steps catch a mistake where it happens. A change that makes the CV too long is
still written, so the next step can fix it.

## Modules

- `save.ts`: applies one edit to the stored CV that `--cv` or the profile of `--profile` names,
  stages the file for writing back, and says whether the CV still fits its pages, with the
  profile, when `--profile` names one.
- `apply.ts`: makes one change to a CV, such as to a block, an item, the person or a contact line,
  and refuses a change that would break the CV, at the part of the input that names it.
- `issues.ts`: the refusals for a move without a place, a wrong anchor, and an index past the end
  of a list.
- `commands.ts`: the four groups of commands this folder adds to the tool: block, item, cv and
  contact.
- `commands.block.ts`: the commands that add, change, remove and move a whole block.
- `commands.contact.ts`: the commands that add, change, remove and move a contact line.
- `commands.cv.ts`: the command that changes the language, the pages, the person or the contact
  title.
- `commands.item.ts`: the commands that add, change, remove and move one item inside a block.
- `commands.schema.ts`: the input of each edit command: the change itself.
- `index.ts`: the door of the folder, which `cli/` imports as `#edit`: the edit commands, and for
  the tests one edit applied and the input of each.

## Example

```sh
oriko block move --cv jane-doe --input '{"id":"awards","page":2}'
oriko item add --cv jane-doe --input '{"block":"tools","value":"Docker"}'
oriko contact remove --cv jane-doe --input '{"index":0}' --dry-run
oriko cv update --cv jane-doe --input '{"person":{"role":"Staff Engineer"}}'
```

`oriko schema block move` shows the input of one command; [the CLI page](../docs/cli.md#commands)
lists them all.

## Connections

- **Uses:**
  - [core/](../core/README.md)
- **Used by:**
  - [cli/](../cli/README.md)

---

[← Back to the README](../README.md)
