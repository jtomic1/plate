import { resolve } from 'node:path';

import { migrate } from 'drizzle-orm/node-postgres/migrator';

import type { Db } from './client.js';

const migrationsFolder = resolve(import.meta.dirname, '../migrations');

export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder });
}
