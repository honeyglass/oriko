/**
 * What must not compile of the engines in classic/render.ts: an engine render does not know.
 *
 * Each case is an `expect(...).type` assertion. A refused call stands beside a valid form of the
 * same call, so the refusal cannot pass for an unrelated reason. Run with `pnpm test`, through
 * TSTyche.
 *
 * @example pnpm exec tstyche tests/api/classic.render.api.tst.ts
 */
import { describe, expect, test } from 'tstyche';
import { render } from '#classic';
import type { Engine, Icons, Photo } from '#classic';
import type { Master, Plan } from '#core';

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
