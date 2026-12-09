# read/

Turns a document into clean text: a job posting, your notes, or an old CV.

The document can be a PDF, a Word file, a web page or plain text, as a file or a link. This
folder reads it, turns hidden characters into spaces, and hands the text to the agent, which
tailors the CV from it. A posting is kept beside its profile, so you can always see what a
version was made for. Notes are kept beside their CV; an old CV is not kept.

adx reads the file and the link: a file lies in the working directory or below your home
directory, or below `--files`, and adx follows no link inside them; a download only goes to a
public address over https. Every file and download has a size limit, because a document from outside
can be anything.

## Modules

- `documents.ts`: runs `oriko read`, and stores the posting and the notes of one call, all or none.
- `documents.schema.ts`: the input of `oriko read`: the posting, the notes, the old CV, and the
  profile and CV they belong to, with the limits of what each reads.
- `sources.ts`: reads every source of one call, a file or a link, through adx, and turns it into
  text, or names every problem it meets in reading them at once; it declares the open web for adx.
- `sources.text.ts`: tells from the content whether a document is PDF, Word, HTML or plain text,
  and picks its reader.
- `sources.pdf.ts`: reads the text out of a PDF file.
- `sources.docx.ts`: reads the text out of a Word file, and refuses one that unpacks to more than
  the limit.
- `sources.jszip.ts`: opens a Word file as the ZIP archive it is and unpacks one part of it, with
  the library jszip, stopping just past the limit.
- `sources.html.ts`: turns a web page into Markdown, and prefers the job data that many job pages
  embed for search engines (JSON-LD).
- `sources.schema.ts`: the fields of that job data `sources.html.ts` reads; it leaves out the rest.
- `sources.parse5.ts`: reads a web page into its elements and text, as a browser does, with the
  library parse5.
- `clean.ts`: turns every character that would not show on screen into a space.
- `issues.ts`: the problems `oriko read` reports itself, each with a hint on what to do next; a
  file or a link that cannot be read is reported by adx.
- `limits.ts`: the limits on a Word file's unpacked text, and on the redirects and time of a
  download; where a source file may lie and what it may hold; the messages for a document of a
  kind oriko does not read and for notes past their limit; and the lists of what
  `sources.text.ts`, `sources.docx.ts` and `sources.html.ts` read of a document.
- `index.ts`: the door of the folder, which `cli/` imports as `#read`: `read` and the open web,
  and for the tests the text of a document, the limits of reading and the code of a document
  without text.

## Example

```sh
oriko read --profile backend-job --posting ~/Downloads/backend-job.pdf
oriko read --cv jane-doe --notes career-notes.md
oriko read --resume old-cv.docx
```

Each call answers the text as JSON; [the command list](../docs/cli.md) says where each is stored.

## Connections

- **Uses:**
  - [core/](../core/README.md)
- **Used by:**
  - [cli/](../cli/README.md)

---

[← Back to the README](../README.md)
