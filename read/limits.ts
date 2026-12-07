/**
 * The limits of oriko read on a Word file and a download.
 *
 * READ_LIMITS: the unpacked text of a Word file, and the redirects and time of one download.
 *
 * @example const web = remote('web', { label: 'the web', public: true, redirects: READ_LIMITS.redirects });
 */
export const READ_LIMITS = {
  /** The text inside a Word file once unpacked, which its ZIP may state falsely. */
  documentBytes: 5_000_000,
  /** The redirects one download may follow, adx's own highest number. */
  redirects: 5,
  /** One try of a download with all its redirects, from the first connect to the last byte. */
  downloadTimeout: 20_000,
} as const;
