/**
 * The reference CV of the tests and the helpers that read a result.
 *
 * fixture: a fresh copy of the reference CV, typed, so a test may change it.
 * unwrap: the value of the check or of the page plan, or its issues thrown so the test fails.
 * codes, paths, messages: the codes of what it refused, in order, and the place inside the file
 * and the message of each.
 * photo: a small PNG that stands in for the photo.
 * icons: the icons of assets/, read as shippedIcons reads them inside a call.
 *
 * @example const plan = unwrap(place(fixture()));
 */
import { readFileSync } from 'node:fs';
import { issueAnswer } from '@honeyglass/adx';
import { PNG } from 'pngjs';
import type { Icons } from '../../classic/docx.ts';
import { Master } from '../../core/cv.schema.ts';
import { within } from '../../core/issues.ts';
import type { FILE, Found, Issues } from '../../core/issues.ts';

export const FIXTURE_URL = new URL('../fixtures/cv.json', import.meta.url);

export const fixture = () => Master.parse(JSON.parse(readFileSync(FIXTURE_URL, 'utf8')));

export const unwrap = <Data extends object>(result: Data | Issues<typeof FILE>): Data => {
  if (isRefused(result)) throw new Error(`refused: ${codes(result).join(', ')}`);
  return result;
};

const isRefused = (result: object): result is Found[] => Array.isArray(result);

const found = (result: object) => (isRefused(result) ? result : []);

export const codes = (result: object) => found(result).map(issue => issue.code);

export const paths = (result: object) => found(result).map(issue => within(issue).join('.'));

export const messages = (result: object) => found(result).map(issue => issueAnswer(issue).message);

export const photo = () => PNG.sync.write(new PNG({ width: 8, height: 8 }));

const icon = (name: string) => readFileSync(new URL(`../../assets/${name}.png`, import.meta.url));

export const icons = (): Icons => ({
  jobPin: icon('job-pin'),
  contact: {
    pin: icon('pin'),
    home: icon('home'),
    phone: icon('phone'),
    mail: icon('mail'),
    globe: icon('globe'),
  },
});
