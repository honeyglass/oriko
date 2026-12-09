/**
 * The constants of profile/: the fields of a profile set's input that its own issues stand at.
 *
 * OWN: the fields of the input a profile's own issue stands at.
 *
 * @example const own = OWN.find(field => field === first);
 */

/** The fields of the input a profile's own issue stands at; `cv` names the CV, whose issues lie below it. */
export const OWN = ['person', 'order', 'blocks'] as const;
