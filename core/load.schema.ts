/**
 * The schema load.ts reads a stored CV or profile with, before the check reads it.
 *
 * AnyJson: any JSON value, so the read refuses only a file that is too large or holds no JSON;
 * the check holds the value to its schema afterwards.
 *
 * @example const value = await file.json(FILE_LIMITS.inputBytes, AnyJson);
 */
import { z } from 'zod';

export const AnyJson = z.unknown();
