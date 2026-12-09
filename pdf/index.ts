/**
 * The door of pdf/: the PDF of a .docx and LibreOffice, the program that sets it, as cli/ and the
 * api tests use them.
 *
 * sofficePaths: for install.sh and the api tests.
 *
 * @example import { soffice, toPdf } from '#pdf';
 */
export { soffice, sofficePaths, toPdf } from './convert.ts';
export { PDF_LIMITS } from './limits.ts';
