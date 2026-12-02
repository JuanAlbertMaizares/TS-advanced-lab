import { TypedEventBus } from "./event-bus";
import { QueryBuilder } from "./query-builder";
import type { Brand, UserId } from "./types";

// ---------- 1. Event Bus tipado ----------
type AppEvents = {
  "user:created": { id: UserId; email: string };
  "user:deleted": { id: UserId; reason?: string };
  "order:paid": { orderId: string; amount: number };
};

const bus = new TypedEventBus<AppEvents>();

bus.on("user:created", ({ id, email }) => {
  // id es branded -> no se puede pasar un string cualquiera
  console.log("nuevo usuario", id, email);
});

bus.emit("user:created", {
  id: "abc" as UserId, // requiere brand
  email: "a@b.com",
});

// @ts-expect-error - falta email
bus.emit("user:created", { id: "x" as UserId });

// @ts-expect-error - evento inexistente
bus.on("nope", () => {});

// ---------- 2. Query Builder DSL ----------
type User = {
  id: string;
  profile: { age: number; name: string };
  active: boolean;
};

const q = new QueryBuilder<User>("users")
  .where("profile.age", { gte: 18 })       // number -> gte OK
  .where("profile.name", { startsWith: "A" }) // string -> startsWith OK
  .where("active", { eq: true })           // boolean -> solo eq
  .orderBy("profile.age", "desc")
  .limit(10)
  .build();

console.log(q);

// @ts-expect-error - gte no existe para string
new QueryBuilder<User>("users").where("profile.name", { gte: 3 });

// @ts-expect-error - campo inválido
new QueryBuilder<User>("users").where("profile.xxx", { eq: 1 });