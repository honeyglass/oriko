/**
 * What must not compile of the parts in terminal/render.types.ts: a field docx does not know.
 *
 * terminal/render.docx.ts spreads the fields of a part into docx's options. tsc checks no excess
 * field of a spread object, so a field docx does not know would leave the file without an error.
 * Each case names the fields the translating file maps itself; every other field, and every field
 * inside it, must be an option of docx with the same name. The check of the check itself stands
 * in classic.render.types.api.tst.ts. Run with `pnpm test`, through TSTyche.
 *
 * @example pnpm exec tstyche tests/api/terminal.render.types.api.tst.ts
 */
import type * as docx from 'docx';
import { describe, expect, test } from 'tstyche';
import type * as terminal from '#terminal';
import type { Unknown } from '../utils/unknown.ts';

type Page = NonNullable<docx.ISectionPropertiesOptions['page']>;

describe('the parts of the terminal .docx', () => {
  test('hold only fields docx knows, past the ones render.docx.ts maps', () => {
    expect<
      Unknown<terminal.Document, docx.IPropertiesOptions, 'page' | 'children'>
    >().type.toBe<never>();
    expect<Unknown<terminal.Document['page'], Page>>().type.toBe<never>();
    expect<Unknown<terminal.Paragraph, docx.IParagraphOptions, 'children'>>().type.toBe<never>();
    expect<Unknown<terminal.Run, docx.IRunOptions, 'kind'>>().type.toBe<never>();
    expect<
      Unknown<terminal.Hyperlink, docx.IExternalHyperlinkOptions, 'kind' | 'link' | 'children'>
    >().type.toBe<never>();
  });
});
