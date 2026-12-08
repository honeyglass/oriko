/**
 * The input of `oriko preview` and `oriko build` on adx, and the answer of preview.
 *
 * INPUT, OUTPUT: the schemas of each command, by the command's name.
 * STYLES: the looks a file may take, which `--style` names.
 *
 * Both take `--credits`; build writes its file through the root `work`, inside the working
 * directory.
 *
 * @example export const preview = read({ description, input: INPUT.preview, run });
 */
import { z } from 'zod';
import { multiline, outFile } from '../core/adx.ts';
import { work } from '../core/home.ts';
import { PDF_LIMITS } from '../pdf/limits.ts';

export const STYLES = ['classic', 'terminal'] as const;

const credits = z
  .boolean()
  .default(false)
  .describe(
    'names oriko and its author on the right of the last page; build takes it with --style terminal only',
  );

export const INPUT = {
  preview: z.object({ credits }),
  build: z.object({
    out: outFile(work, { label: 'output' }).describe(
      `the .docx or .pdf to write, a path inside the working directory; a .pdf needs LibreOffice, which may take at most ${PDF_LIMITS.pdfTimeout / 1000} seconds`,
    ),
    style: z
      .enum(STYLES)
      .default('classic')
      .describe('the look of the file: classic, or terminal like the preview'),
    credits,
  }),
};

export const OUTPUT = {
  preview: z.object({ preview: multiline().describe('the pages, 84 characters wide') }),
};
