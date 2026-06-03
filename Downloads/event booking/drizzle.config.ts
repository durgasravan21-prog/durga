import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./drizzle/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.POSTGRES_URL || "postgres://pulse_admin:PulseEvents123!@db.cohfyzvxnbnowswqgeoo.supabase.co:5432/postgres",
  },
});
