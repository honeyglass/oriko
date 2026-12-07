/**
 * The codes the classic look and its photo raise on adx, each declared once with its action and
 * hint.
 *
 * photoUnreadable: a picture or a stored photo that is neither a PNG nor a JPEG picture.
 *
 * adx reads the picture of `photo set` through a path field, so a missing file, one that is no
 * regular file and one past the byte limit are adx's own codes.
 *
 * @example return [issue.photoUnreadable.at(['cv', 'person', 'photo'])];
 */
import { code } from '@honeyglass/adx';

export const photoUnreadable = code(
  'PHOTO_UNREADABLE',
  'fix',
  'Use a PNG or JPEG file, for example with "oriko photo set --file <file>"',
);
