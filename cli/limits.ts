/**
 * The constants of cli/: the looks a built file may take, and the files build writes.
 *
 * STYLES: the looks a file may take, which `--style` names.
 * OUTPUTS: the extensions of the files build writes.
 *
 * @example const style = z.enum(STYLES).default('classic');
 */
export const STYLES = ['classic', 'terminal'] as const;

export const OUTPUTS = ['.docx', '.pdf'];
