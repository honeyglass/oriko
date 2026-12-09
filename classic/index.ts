/**
 * The door of classic/: the classic look and `oriko photo set`, as cli/ and the api tests use them.
 *
 * squarePhoto, Icons, Photo: for the api tests only.
 * Document, Paragraph, Run, Drawing, Hyperlink, Table, Row, Cell, Border, Shading: the parts of
 *   the file render lays out, for the api tests only.
 *
 * @example import { render, set } from '#classic';
 */
export { squarePhoto } from './images.ts';
export { set } from './photo.ts';
export { render, shippedIcons } from './render.ts';
export type { Engine, Icons, Photo } from './render.ts';
export type {
  Border,
  Cell,
  Document,
  Drawing,
  Hyperlink,
  Paragraph,
  Row,
  Run,
  Shading,
  Table,
} from './render.types.ts';
