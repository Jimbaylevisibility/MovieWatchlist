import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };
import { env } from "../config/env.js";

export const contract = contractFromJson(contractJson);

const globalForDb = globalThis;

export const db =
  globalForDb.__watchlistDb ??
  postgres({
    contract,
    url: env.DATABASE_URL,
    log: env.NODE_ENV === "development" ? console : undefined,
  });

if (env.NODE_ENV !== "production") {
  globalForDb.__watchlistDb = db;
}