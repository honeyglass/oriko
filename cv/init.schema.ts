/**
 * The input of `oriko init` on adx: the name of the new CV, and what it needs to be created.
 *
 * Input: the schema of the command's own fields, `--cv` and the fields of a new CV.
 *
 * @example export const init = effect({ description, global: false, input: Input, plan });
 */
import { z } from 'zod';
import { Id, NewCv } from '../core/cv.schema.ts';

export const Input = z.object({ cv: Id.describe('the name of the new CV'), ...NewCv.shape });
