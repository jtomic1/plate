import { Global, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createDb, type Db } from '@plate/db';

import type { Env } from '../config/env.js';
import { DB, InjectDb } from './database.tokens.js';

const logger = new Logger('Database');

@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>): Db => {
        const db = createDb(config.get('DATABASE_URL', { infer: true }), {
          // Fail in seconds when the database host is unreachable.
          connectionTimeoutMillis: 5_000,
        });
        // pg emits 'error' on the pool when an idle connection dies (e.g. the database restarts).
        // An 'error' event without a listener crashes the process.
        db.$client.on('error', (error) => {
          logger.error({ err: error }, 'Idle database connection failed');
        });
        return db;
      },
    },
  ],
  exports: [DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@InjectDb() private readonly db: Db) {}

  // Runs after the HTTP server has stopped and drained its requests.
  async onApplicationShutdown(): Promise<void> {
    await this.db.$client.end();
    logger.log('Connection pool closed');
  }
}
