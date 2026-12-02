import type { Paths, Prettify } from "./types";

// Resuelve el tipo en un path "a.b.c" vía template literals recursivos
type Get<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? Get<T[K], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

// Union discriminado: cada operador es un objeto independiente
type Ops<V> = V extends number
  ?
      | { eq: V }
      | { gt: V }
      | { lt: V }
      | { gte: V }
      | { lte: V }
      | { between: [V, V] }
  : V extends string
    ?
        | { eq: V }
        | { contains: V }
        | { startsWith: V }
        | { in: readonly V[] }
    : V extends boolean
      ? { eq: V }
      : { eq: V };

export type Condition<T, P extends Paths<T>> = {
  field: P;
  op: Ops<Get<T, P>>;
};

export type OrderClause<T> = {
  field: Paths<T>;
  dir: "asc" | "desc";
};

export class QueryBuilder<T extends Record<string, unknown>> {
  private _where: Condition<T, Paths<T>>[] = [];
  private _order?: OrderClause<T>;
  private _limit?: number;

  constructor(private readonly table: string) {}

  where<P extends Paths<T>>(field: P, op: Ops<Get<T, P>>): this {
    this._where.push({ field, op } as Condition<T, Paths<T>>);
    return this;
  }

  orderBy<P extends Paths<T>>(field: P, dir: "asc" | "desc" = "asc"): this {
    this._order = { field, dir } as OrderClause<T>;
    return this;
  }

  limit(n: number): this {
    this._limit = n;
    return this;
  }

  build(): Prettify<{
    table: string;
    where: Condition<T, Paths<T>>[];
    order?: OrderClause<T>;
    limit?: number;
  }> {
    return {
      table: this.table,
      where: this._where,
      ...(this._order !== undefined && { order: this._order }),
      ...(this._limit !== undefined && { limit: this._limit }),
    };
  }
}