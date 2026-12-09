# classic/

The classic style (`--style classic`, the default): the CV as a Word file in two columns, with
your photo.

It turns the page plan from `core/` into a .docx. For a PDF it sets a few distances differently,
so the PDF from LibreOffice matches the one from Google Docs. Blocks with a timeline, such as jobs
and education, stand on the left; all others, such as skills and languages, on the right. The
photo sits round at the top, and the icons of the contact lines and jobs come from `assets/`,
which adx reads as a directory the package ships.

The photo lives here too, since only this style shows it: `oriko photo set --file <picture>` takes
any PNG or JPEG in the working directory or below your home directory (`--files` moves that one) and
stores it as the square picture the CV uses. It runs on the toolkit `@honeyglass/adx`, which
writes nothing when a check refuses the call. Otherwise adx writes the photo and the CV or profile
that names it whole beside their places and moves them in one after the other; the two moves are
not one step, and when the second fails, the answer says that the photo is already in place.

## Modules

- `render.ts`: lays out the classic CV as a Word file, one table per page, for Google Docs or for
  LibreOffice; `core/zip.ts` then makes the photo run 1 pt high and fixes dates and ids.
- `render.docx.ts`: writes that layout as a Word file with the docx library, and chooses nothing
  itself.
- `render.types.ts`: the parts of the Word file `render.ts` lays out and `render.docx.ts` writes:
  the document, its paragraphs, runs, drawings, hyperlinks and tables, with their rows and cells.
- `photo.ts`: runs `oriko photo set` on adx, which stores a picture as the photo of a CV or of one
  profile.
- `photo.schema.ts`: the input of `photo set`: the picture, read from the working directory or
  below `--files`, with its byte limit.
- `images.ts`: makes the square photo `photo set` stores from the picture it names, and makes the
  round photo and the plain color bar of the file.
- `images.jpeg.ts`: reads the pixels of a JPEG picture with the library jpeg-js.
- `images.fastpng.ts`: reads the pixels of a PNG picture with the library fast-png, widened to the
  red, green, blue and alpha bytes the photo needs; it reads the chunks as pngjs did, and refuses
  image data that unpacks to more than the picture's rows.
- `images.png.ts`: writes a PNG with the library pngjs.
- `issues.ts`: the error of a picture or a stored photo that is no PNG or JPEG.
- `limits.ts`: the colors, fonts and sizes of the classic look; a cell without margins, a border
  and a cell without one, the borders of a timeline's rail and the shading of its line; the values
  where Google Docs and LibreOffice set it apart; the message for a photo that is no picture; and
  the size of a stored photo, and what reading a PNG needs to know of the format.
- `index.ts`: the door of the folder, which `cli/` imports as `#classic`: the classic file, its
  icons and `photo set`, and for the tests the square photo and the parts of the file.
- `images.fflate.ts`: counts how many bytes the image data of a PNG unpacks to, with the library
  fflate, and stops at once past a limit, so a small file never unpacks to gigabytes.

## Example

```sh
oriko photo set --file ~/Pictures/portrait.jpg --replace    # the photo of your CV
oriko build --profile go-e-senior-backend --out go-e.docx   # classic is the default style
```

A stored photo is kept data, so a new one replaces it only with `--replace`. The build reads the
stored photo and makes it round in the file.

## Connections

- **Uses:**
  - [core/](../core/README.md)
- **Used by:**
  - [cli/](../cli/README.md)

---

[← Back to the README](../README.md)
