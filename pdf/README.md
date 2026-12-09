# pdf/

Turns a Word file into a PDF, through LibreOffice on your own computer.

oriko writes .docx files. When you ask for a PDF, this folder hands the file to LibreOffice
with the fonts from `assets/fonts/`, so lines and pages break where Google Docs breaks them.
Where the PDF still differs: [Compatibility](../docs/compatibility.md). Without LibreOffice,
the answer asks to install it, or to save the .docx as PDF in Google Docs instead.
[install.sh](../install.sh) asks `#pdf` where LibreOffice may be installed.

## Modules

- `convert.ts`: declares LibreOffice as a program adx runs, hands it a Word file and returns the
  PDF, and knows where each system installs LibreOffice.
- `issues.ts`: the errors this folder reports: LibreOffice is missing, or it wrote no PDF.
- `limits.ts`: how long one run of LibreOffice may take, and how large a PDF oriko reads back.
- `index.ts`: the door of the folder, which `cli/` imports as `#pdf`: the PDF, LibreOffice and
  its limits, and for install.sh and the tests where LibreOffice keeps its program.

## Example

```sh
oriko build --profile go-e-senior-backend --out go-e.pdf
```

A file name that ends in `.pdf` sends the Word file through this folder.

## Connections

- **Uses:**
  - [core/](../core/README.md)
- **Used by:**
  - [cli/](../cli/README.md)

---

[← Back to the README](../README.md)
