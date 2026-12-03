import { drizzle } from 'drizzle-orm/node-postgres';
import type { PoolConfig } from 'pg';

import * as schema from './schema/index.js';

export function createDb(url: string, pool: Omit<PoolConfig, 'connectionString'> = {}) {
  return drizzle({
    connection: { ...pool, connectionString: url },
    schema,
    casing: 'snake_case',
  });
}

export type Db = ReturnType<typeof createDb>;
