import { defineConfig } from 'drizzle-kit';

/** Drizzle Kit config (typed). Set DATABASE_URL to your Postgres/Supabase
 *  connection string, then run `npx drizzle-kit generate|push`. */
export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL || '' },
  strict: true,
});
