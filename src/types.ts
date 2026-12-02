// 1. Prettify: aplana intersecciones para mejor DX en el editor
export type Prettify<T> = { [K in keyof T]: T[K] } & {};

// 2. Branded type: nominal typing simulado
export declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };
export type UserId = Brand<string, "UserId">;

// 3. DeepReadonly recursivo
export type DeepReadonly<T> = T extends (infer U)[]
  ? ReadonlyArray<DeepReadonly<U>>
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

// 4. Paths recursivos de un objeto como template literals (para query builder)
export type Paths<T, Prefix extends string = ""> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? Paths<T[K], `${Prefix}${K}.`> | `${Prefix}${K}`
        : `${Prefix}${K}`;
    }[keyof T & string]
  : never;

// 5. Type guard genérico reutilizable
export const isNonNullable = <T>(v: T): v is NonNullable<T> =>
  v !== null && v !== undefined;

// 6. Unwrap de promesas profundamente (útil en event bus)
export type Awaited_<T> = T extends Promise<infer U> ? Awaited_<U> : T;

// 7. Distributive helper: aplica F a cada miembro de un union
export type Distribute<T, F extends (x: never) => unknown> =
  T extends unknown ? ReturnType<F> : never;