/**
 * The PDF of a .docx, set by LibreOffice, so a CV leaves oriko without a detour through Google Docs.
 *
 * soffice: LibreOffice as a program adx runs; the tool lists it, and a test mocks it.
 * toPdf: the PDF of a .docx, or adx's refusal at `out` when LibreOffice is missing or fails.
 * sofficePaths: where LibreOffice keeps its program; install.sh imports it.
 *
 * adx runs LibreOffice in a fresh directory, with no variable of the person, and stops it after its
 * time. It gets the fonts in assets/fonts, the versions Google Docs uses, so the PDF matches the
 * one Google Docs makes; render() writes the .docx for LibreOffice's way of setting it.
 *
 * @example const pdf = await toPdf(docx, platform);
 */
import { assets, program, runDir } from '#core';
import * as issue from './issues.ts';
import { PDF_LIMITS } from './limits.ts';

/** A run past its time fails as any other run: one code says LibreOffice wrote no PDF. */
export const soffice = program('soffice', {
  label: 'LibreOffice',
  paths: sofficePaths(),
  timeout: PDF_LIMITS.pdfTimeout,
  bytes: PDF_LIMITS.pdfBytes,
  codes: {
    missing: issue.notInstalled,
    failed: issue.conversionFailed,
    timeout: issue.conversionFailed,
  },
});

/**
 * A profile of its own, in the directory of the run, so a LibreOffice the person has open neither
 * blocks the run nor sees it. LibreOffice takes it only as an absolute URL.
 *
 * @param docx - the Word file
 * @param platform - the system oriko runs on, as Node names it, such as darwin
 * @returns the PDF
 * @throws NOT_INSTALLED, CONVERSION_FAILED, or SYSTEM_REFUSED for a temp directory adx cannot
 * name, each with action ask at `out`, the field of the PDF
 */
export const toPdf = (docx: Uint8Array, platform: string) =>
  soffice.run({
    at: 'out',
    args: [
      ['-env:UserInstallation=file://', runDir('profile')],
      '--headless',
      '--convert-to',
      'pdf',
      'cv.docx',
    ],
    inputs: {
      'cv.docx': docx,
      'fonts.conf': new TextEncoder().encode(fontConfig(systemFonts(platform))),
      fonts: assets.dir('fonts'),
    },
    output: 'cv.pdf',
    env: { FONTCONFIG_PATH: [runDir()], FONTCONFIG_FILE: [runDir('fonts.conf')] },
  });

// A fixed directory of the system, which fontconfig reads where it stands.
const systemFonts = (platform: string) =>
  platform === 'darwin' ? '/System/Library/Fonts' : '/usr/share/fonts';

// Without a window, LibreOffice finds fonts through fontconfig, on macOS through a copy of its
// own, and adds its own font directory there itself. The file names oriko's fonts first, then the
// system's, and leaves out the directories a person installs fonts into: another version of Open
// Sans or Fira Code sets other line breaks. A directory with prefix="cwd" lies in the directory of
// the run. Google Docs sets the bullet mark, written in Segoe UI Symbol, in Quattrocento Sans.
// Calibri is not free: Oriko Heading is Carlito, which has its widths, with the baseline Google
// Docs gives it.
// LibreOffice swaps Calibri for Carlito on its own, so Carlito is hidden and leads there too.
const fontConfig = (system: string) =>
  [
    '<?xml version="1.0"?>',
    '<fontconfig>',
    '  <dir prefix="cwd">fonts</dir>',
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
