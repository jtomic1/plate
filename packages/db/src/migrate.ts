import { createDb } from './client.js';
import { requireDatabaseUrl } from './env.js';
import { runMigrations } from './migrator.js';

const db = createDb(requireDatabaseUrl());

try {
  await runMigrations(db);
  console.log('Migrations are up to date.');
} finally {
  await db.$client.end();
}
