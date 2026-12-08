import type {
  LiteralUnion,
  OptionalKeysOf,
  RequiredKeysOf,
  Simplify,
} from "type-fest";

/**
 * This type is used to omit properties from a type. This is a stricter version
 * of `Omit`. When `Error` is `false`, the type will not error if the key is not
 * found in `T`.
 */
export type OmitStrict<
  T,
  K extends (Error extends false ? LiteralUnion<keyof T, string> : keyof T),
  Error extends boolean = true,
> = T extends any ? Pick<T, Exclude<keyof T, K>> : never;

/**
 * This type is used to modify a type, making only the given properties
 * optional.
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Converts all properties of a type to required, allowing each property value
 * that was previously optional to be `undefined`.
 *
 * This utility ensures every property key is present in the resulting object
 * type, regardless of whether the original property was optional or required.
 * Each property value can explicitly be `undefined`, making it useful for
 * scenarios where you want to enforce the presence of keys but allow missing
 * values.
 *
 * @example
 *   type Example = { foo?: string; bar: number };
 *   type Result = RequiredKeys<Example>;
 *   // Result: { foo: string | undefined; bar: number }
 */
export type RequiredKeys<T extends object | undefined> = T extends object
  ? {
      [K in RequiredKeysOf<T>]: T[K];
    } & {
      [K in OptionalKeysOf<T>]-?: T[K] | undefined;
    }
  : T;

/**
 * Deeply converts all nullable properties (`T | null`) to optional properties
 * (`T?`).
 *
 * Recursively traverses object types and makes any property whose type includes
 * `null` optional, keeping `null` in the value type and including optionality.
 * Non-nullable properties are preserved as-is, but also recursively
 * transformed.
 *
 * @example
 *   type Example = { foo: string | null; bar: { baz: number | null } };
 *   type Result = NullableToOptional<Example>;
 *   // Result: { foo?: string | null; bar: { baz?: number | null } }
 */
export type NullableToOptional<T> =
  T extends Array<infer U>
    ? Array<NullableToOptional<U>>
    : T extends object
      ? Simplify<
          {
            [K in keyof T as null extends T[K] ? K : never]?: NonNullable<
              T[K]
            > extends object
              ? NullableToOptional<NonNullable<T[K]>> | null
              : T[K];
          } & {
            [K in keyof T as null extends T[K] ? never : K]: T[K] extends object
              ? NullableToOptional<T[K]>
              : T[K];
          }
        >
      : T;

/**
 * Recursively extracts all valid dot-separated prefixes from a key. e.g.
 * "pages.home.title" => "pages" | "pages.home" | "pages.home.title"
 */
export type DotSeparatedPrefixes<T extends string> =
  T extends `${infer Head}.${infer Tail}`
    ? Head | `${Head}.${DotSeparatedPrefixes<Tail>}`
    : T;
