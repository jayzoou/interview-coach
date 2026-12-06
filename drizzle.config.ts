import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Set DATABASE_URL before using Drizzle Kit.');

export default defineConfig({
  dialect: 'postgresql',
  schema: './lib/db-schema.ts',
  out: './drizzle',
  dbCredentials: { url },
});