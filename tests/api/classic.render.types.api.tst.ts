/**
 * What must not compile of the parts in classic/render.types.ts: a field docx does not know.
 *
 * classic/render.docx.ts spreads the fields of a part into docx's options. tsc checks no excess
 * field of a spread object, so a field docx does not know would leave the file without an error.
 * Each case names the fields the translating file maps itself; every other field, and every field
 * inside it, must be an option of docx with the same name. Run with `pnpm test`, through TSTyche.
 *
 * @example pnpm exec tstyche tests/api/classic.render.types.api.tst.ts
 */
import type * as docx from 'docx';
import { describe, expect, test } from 'tstyche';
import type * as classic from '#classic';
import type { Unknown } from '../utils/unknown.ts';

type Defaults = NonNullable<NonNullable<docx.IStylesOptions['default']>['document']>;
type Page = NonNullable<docx.ISectionPropertiesOptions['page']>;
type Numbering = docx.INumberingOptions['config'][number];

// The check itself names a field docx does not know, and one inside a field it knows, so a case
// of this file or of terminal.render.types.api.tst.ts cannot pass for an unrelated reason.
test('names a field docx does not know, also inside another field', () => {
  expect<Unknown<{ text: string; tint: string }, docx.IRunOptions>>().type.toBe<'tint'>();
  expect<
    Unknown<{ spacing: { before: number; gap: number } }, docx.IParagraphOptions>
  >().type.toBe<'spacing.gap'>();
});

describe('the parts of the classic .docx', () => {
  test('hold only fields docx knows, past the ones render.docx.ts maps', () => {
    expect<
      Unknown<
        classic.Document,
        docx.IPropertiesOptions,
        'defaults' | 'numbering' | 'page' | 'header' | 'footer' | 'children'
      >
    >().type.toBe<never>();
    expect<Unknown<classic.Document['defaults'], Defaults>>().type.toBe<never>();
    expect<Unknown<classic.Document['numbering'][number], Numbering>>().type.toBe<never>();
    expect<Unknown<classic.Document['page'], Page>>().type.toBe<never>();
    expect<
      Unknown<classic.Paragraph, docx.IParagraphOptions, 'kind' | 'children'>
    >().type.toBe<never>();
    expect<Unknown<classic.Run, docx.IRunOptions, 'kind'>>().type.toBe<never>();
    expect<
      Unknown<classic.Drawing, docx.IMediaTransformation, 'kind' | 'bytes'>
    >().type.toBe<never>();
    expect<
      Unknown<classic.Hyperlink, docx.IExternalHyperlinkOptions, 'kind' | 'link' | 'children'>
    >().type.toBe<never>();
    expect<
      Unknown<classic.Table, docx.ITableOptions, 'kind' | 'width' | 'rows'>
    >().type.toBe<never>();
    expect<Unknown<classic.Row, docx.ITableRowOptions, 'children'>>().type.toBe<never>();
    expect<
      Unknown<classic.Cell, docx.ITableCellOptions, 'children' | 'width'>
    >().type.toBe<never>();
    expect<Unknown<classic.Border, docx.IBorderOptions>>().type.toBe<never>();
    expect<Unknown<classic.Shading, docx.IShadingAttributesProperties>>().type.toBe<never>();
  });
});
