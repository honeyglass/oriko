# terminal/

The terminal style (`--style terminal`): the CV as framed text, in the terminal and as a file.

`oriko preview` draws every page as a sheet of text, so you see what goes on which page before
any file exists. The same sheets also become a Word file in a monospace font, one sheet per page.
On request, the last page names oriko and its author.

What each mark of the sheets means: [Terminal preview](../docs/terminal-preview.md).

## Modules

- `sheets.ts`: draws each page of the CV as a framed sheet of text, as `oriko preview` shows it.
- `render.ts`: lays out the same sheets as a Word file, one sheet per A4 page, in the font Fira
  Code, and links the URL of oriko in the credits.
- `render.docx.ts`: writes that layout as a Word file with the docx library, and chooses nothing
  itself.
- `render.types.ts`: the parts of the Word file `render.ts` lays out and `render.docx.ts` writes:
  the document, its paragraphs, runs and hyperlinks.
- `with.credits.ts`: adds a short note to the last page that the CV was made with oriko, and by
  whom.
- `limits.ts`: where oriko lives, and the widths, rows, font and page edges of the terminal look.
- `index.ts`: the door of the folder, which `cli/` imports as `#terminal`: the preview, the
  terminal file and the credits, and for the tests the parts of the file.

## Example

```sh
oriko preview --profile go-e-senior-backend
oriko build --profile go-e-senior-backend --style terminal --credits --out go-e-terminal.docx
```

`--credits` adds the note from `with.credits.ts`; `build` takes it only together with
`--style terminal`.

## Connections

- **Uses:**
  - [core/](../core/README.md)
- **Used by:**
  - [cli/](../cli/README.md)

---

[← Back to the README](../README.md)
