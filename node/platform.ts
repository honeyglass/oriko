/**
 * The system oriko runs on, as Node names it, such as darwin for macOS and linux.
 *
 * platform: the name, which cli/ hands to pdf/ for the fonts of the system.
 *
 * @example const pdf = await toPdf(docx, platform);
 */
export { platform } from 'node:process';
