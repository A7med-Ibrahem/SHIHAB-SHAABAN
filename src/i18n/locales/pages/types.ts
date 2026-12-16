/** Turns literal types into their widened primitive types for translation bundles. */
export type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>
}
