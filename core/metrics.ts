/**
 * A length of a .docx in pt, the unit the estimate and the page plan count in.
 *
 * pt: a DXA length in pt.
 *
 * @example const height = pt(SPACE.jobGap) + LINE.wide;
 */
export const pt = (dxa: number) => dxa / 20;
