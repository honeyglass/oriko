/**
 * The limits on one run of LibreOffice when it sets a PDF.
 *
 * PDF_LIMITS: the seconds one run may take, and the bytes of the PDF oriko reads back.
 *
 * @example program('soffice', { seconds: PDF_LIMITS.pdfSeconds, bytes: PDF_LIMITS.pdfBytes, … });
 */
export const PDF_LIMITS = {
  /** One run of LibreOffice; its first run on a system sets up its profile and takes longest. */
  pdfSeconds: 120,
  /** The largest PDF oriko reads back; a CV has a few hundred kilobytes. */
  pdfBytes: 20_000_000,
} as const;
