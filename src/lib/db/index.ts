import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as tables from "./tables";
import * as relations from "./relations";
const globalDb = globalThis as typeof globalThis & {
  pool?: ReturnType<typeof postgres>;
};
const pool = (globalDb.pool ??= postgres(process.env.DATABASE_URL!, {
  max: 5,
  prepare: false,
  idle_timeout: 20,
  connect_timeout: 10,
}));
export const db = drizzle(pool, { schema: { ...tables, ...relations } });
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
