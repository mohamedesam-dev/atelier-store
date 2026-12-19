import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Set a fresh deadline for every HTTP query, including auth requests.
neonConfig.fetchFunction = (input: RequestInfo | URL, init?: RequestInit) =>
  fetch(input, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

const sql = neon(process.env.DATABASE_URL!);

export const db = drizzle(sql, { schema });
