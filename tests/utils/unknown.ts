/**
 * The fields of a part that an options type does not know, for the type tests of the renderers.
 *
 * Unknown: each such field by its path, past the fields the translating file maps itself.
 *
 * tsc checks no excess field of a spread object, so a translating file that spreads a part into
 * docx's options needs this check to refuse a field docx does not know.
 *
 * @example expect<Unknown<classic.Run, docx.IRunOptions, 'kind'>>().type.toBe<never>();
 */

/** The fields of a part, by their path, that the options do not know, past the mapped ones. */
export type Unknown<Part, Options, Mapped extends PropertyKey = never> = {
  [Key in Exclude<keyof Part, Mapped>]-?: Key extends keyof Options
    ? Inside<NonNullable<Part[Key]>, NonNullable<Options[Key]>, Key & string>
    : Key & string;
}[Exclude<keyof Part, Mapped>];

/**
 * The unknown fields inside an object or the items of a list, below the path of its field. An
 * option may also take a word or `false`, so only its objects and lists count here.
 */
type Inside<Value, Option, Path extends string> = Value extends readonly (infer Item)[]
  ? Inside<Item, Extract<Option, readonly unknown[]>[number], Path>
  : Value extends object
    ? [Extract<Option, object>] extends [never]
      ? Path
      : `${Path}.${Unknown<Value, Extract<Option, object>>}`
    : never;
