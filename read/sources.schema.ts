/**
 * The schema of a JobPosting that a page states as JSON-LD, as sources.html.ts reads it.
 *
 * JobPosting: the fields a JobPosting needs here; the rest of what a page states is left out.
 *
 * @example const parsed = JobPosting.safeParse(item);
 */
import { z } from 'zod';

export const JobPosting = z.looseObject({
  title: z.string(),
  description: z.string(),
  hiringOrganization: z.union([z.string(), z.looseObject({ name: z.string() })]).optional(),
});
export type JobPosting = z.output<typeof JobPosting>;
