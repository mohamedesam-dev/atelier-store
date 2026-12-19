import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
    },
  },
  rateLimit: { enabled: true, window: 60, max: 60 },
  logger: {
    log(level) {
      if (level === "error" || level === "warn")
        console.warn("Authentication request failed");
    },
  },
  plugins: [nextCookies()],
});
