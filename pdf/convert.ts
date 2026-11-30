/**
 * The PDF of a .docx, set by LibreOffice, so a CV leaves oriko without a detour through Google Docs.
 *
 * soffice: LibreOffice as a program adx runs; the tool lists it, and a test fakes it.
 * toPdf: the PDF of a .docx, or adx's refusal at `out` when LibreOffice is missing or fails.
 * sofficePaths: where LibreOffice keeps its program; install.sh imports it.
 *
 * adx runs LibreOffice in a fresh folder, with no variable of the person, and stops it after its
 * time. It gets the fonts in assets/fonts, the versions Google Docs uses, so the PDF matches the
 * one Google Docs makes; render() writes the .docx for LibreOffice's way of setting it.
 *
 * @example const pdf = await toPdf(docx);
 */
import { program, runDir } from '@honeyglass/adx';
import { assets } from '../core/home.ts';
import * as issue from './issues.ts';
import { PDF_LIMITS } from './limits.ts';

/** A run past its time fails as any other run: one code says LibreOffice wrote no PDF. */
export const soffice = program('soffice', {
  as: 'LibreOffice',
  paths: sofficePaths(),
  seconds: PDF_LIMITS.pdfSeconds,
  bytes: PDF_LIMITS.pdfBytes,
  missing: issue.notInstalled,
  failed: issue.conversionFailed,
  timeout: issue.conversionFailed,
});

/**
 * A profile of its own, in the folder of the run, so a LibreOffice the person has open neither
 * blocks the run nor sees it. LibreOffice takes it only as an absolute address.
 *
 * @param docx - the Word file
 * @returns the PDF
 * @throws NOT_INSTALLED, CONVERSION_FAILED, or SYSTEM_REFUSED for a temp folder adx cannot
 * name, each of kind ask at `out`, the field of the PDF
 */
export const toPdf = (docx: Uint8Array) =>
  soffice.run({
    at: 'out',
    args: [
      ['-env:UserInstallation=file://', runDir('profile')],
      '--headless',
      '--convert-to',
      'pdf',
      'cv.docx',
    ],
    put: {
      'cv.docx': docx,
      'fonts.conf': new TextEncoder().encode(fontConfig(SYSTEM_FONTS)),
      fonts: assets.dir('fonts'),
      office: soffice.dir(OFFICE_FONTS),
    },
    take: 'cv.pdf',
    env: { FONTCONFIG_PATH: [runDir()], FONTCONFIG_FILE: [runDir('fonts.conf')] },
  });

// LibreOffice keeps its fonts beside its program: in the app bundle on macOS, in share elsewhere.
const OFFICE_FONTS = process.platform === 'darwin' ? '../Resources/fonts' : '../share/fonts';

// A fixed folder of the system, which fontconfig reads where it stands.
const SYSTEM_FONTS = process.platform === 'darwin' ? '/System/Library/Fonts' : '/usr/share/fonts';

// Without a window, LibreOffice finds fonts through fontconfig; on macOS through a copy that knows
// only LibreOffice's own fonts. The file names oriko's fonts first, then LibreOffice's and the
// system's, and leaves out the folders a person installs fonts into: another version of Open Sans
// or Fira Code sets other line breaks. A folder with prefix="cwd" lies in the folder of the run.
// Google Docs sets the bullet mark, written in Segoe UI Symbol, in Quattrocento Sans. Calibri is
// not free: Oriko Heading is Carlito, which has its widths, with the baseline Google Docs gives it.
// LibreOffice swaps Calibri for Carlito on its own, so Carlito is hidden and leads there too.
const fontConfig = (system: string) =>
  [
    '<?xml version="1.0"?>',
    '<fontconfig>',
    '  <dir prefix="cwd">fonts</dir>',
    '  <dir prefix="cwd">office</dir>',
    `  <dir>${system}</dir>`,
    '  <alias binding="same"><family>Segoe UI Symbol</family>',
    '    <prefer><family>Quattrocento Sans</family></prefer></alias>',
    '  <selectfont><rejectfont><pattern><patelt name="family"><string>Carlito</string>',
    '    </patelt></pattern></rejectfont></selectfont>',
    ...['Calibri', 'Carlito'].map(
      family =>
        `  <alias binding="same"><family>${family}</family><prefer><family>Oriko Heading</family></prefer></alias>`,
    ),
    '  <cachedir prefix="cwd">fontcache</cachedir>',
    '</fontconfig>',
    '',
  ].join('\n');

/**
 * One list for every system, so `schema` names the same places wherever oriko runs.
 *
 * @returns the places the LibreOffice installer of macOS and of Linux puts its program
 */
export function sofficePaths() {
  return [
    '/Applications/LibreOffice.app/Contents/MacOS/soffice',
    '/usr/bin/soffice',
    '/usr/bin/libreoffice',
    '/snap/bin/libreoffice',
    '/opt/libreoffice/program/soffice',
  ];
}
