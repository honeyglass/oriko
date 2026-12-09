/**
 * What must not compile of the engines in classic/docx.ts: an engine render does not know.
 *
 * Each case is an `expect(...).type` assertion. A refused call stands beside a valid form of the
 * same call, so the refusal cannot pass for an unrelated reason. Run with `pnpm test`, through
 * TSTyche.
 *
 * @example pnpm exec tstyche tests/api/docx.api.tst.ts
 */
import { describe, expect, test } from 'tstyche';
import { render } from '../../classic/docx.ts';
import type { Engine, Icons, Photo } from '../../classic/docx.ts';
import type { Master } from '../../core/cv.schema.ts';
import type { Plan } from '../../core/place.schema.ts';

declare const cv: Master;
declare const plan: Plan;
declare const photo: Photo;
declare const icons: Icons;

describe('the engine of the classic .docx', () => {
  test('is Google Docs or LibreOffice, and nothing else', () => {
    expect<Engine>().type.toBe<'google' | 'libreoffice'>();
  });

  test('render refuses an engine it does not know', () => {
    expect(render).type.toBeCallableWith(cv, plan, photo, icons, 'libreoffice');
    expect(render).type.not.toBeCallableWith(cv, plan, photo, icons, 'word');
  });
});
