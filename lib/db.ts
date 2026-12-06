import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

function connect() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error('DATABASE_URL is required.');
  return drizzle(postgres(url, { max: 4, prepare: false }));
}

let connection: ReturnType<typeof connect> | undefined;

export function db() {
  connection ??= connect();
  return connection;
}