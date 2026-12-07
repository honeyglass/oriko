/**
 * The codes of a PDF build, each declared once with its action and hint.
 *
 * notInstalled, conversionFailed: LibreOffice missing, or failing on the .docx or past its time.
 *
 * Both are for the person to solve, so both have action ask. CONVERSION_FAILED has a name of its
 * own, since adx owns SYSTEM_REFUSED. adx raises both when it runs LibreOffice, and writes the
 * message, so the install commands of each system stand in the hint of NOT_INSTALLED.
 *
 * @example program('soffice', { codes: { missing: issue.notInstalled, failed: issue.conversionFailed, … }, … });
 */
import { code } from '@honeyglass/adx';

export const notInstalled = code(
  'NOT_INSTALLED',
  'ask',
  'Ask the person to install LibreOffice (on macOS brew install --cask libreoffice, on Debian or Ubuntu sudo apt install libreoffice, or from https://www.libreoffice.org/download), then call again; without it, build a .docx and save it as PDF in Google Docs',
);
export const conversionFailed = code(
  'CONVERSION_FAILED',
  'ask',
  'Tell the person what LibreOffice answered; a .docx saved as PDF in Google Docs works without it',
);
