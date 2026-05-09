import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./database";
import * as schema from "./database/schema";

export const auth = betterAuth({
  basePath: "/api/auth",
  baseURL: process.env.WEBSITE_URL ?? "http://localhost:4200",
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET ?? "aprendr-secret-key-change-in-prod",
  trustedOrigins: ["*"],
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "student" },
      bio: { type: "string", required: false },
      headline: { type: "string", required: false },
      website: { type: "string", required: false },
    },
  },
});
