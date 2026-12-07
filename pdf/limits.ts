/**
 * The limits on one run of LibreOffice when it sets a PDF.
 *
 * PDF_LIMITS: the milliseconds one run may take, and the bytes of the PDF oriko reads back.
 *
 * @example program('soffice', { timeout: PDF_LIMITS.pdfTimeout, bytes: PDF_LIMITS.pdfBytes, … });
 */
export const PDF_LIMITS = {
  /** One run of LibreOffice; its first run on a system sets up its profile and takes longest. */
  pdfTimeout: 120_000,
  /** The largest PDF oriko reads back; a CV has a few hundred kilobytes. */
  pdfBytes: 20_000_000,
} as const;
