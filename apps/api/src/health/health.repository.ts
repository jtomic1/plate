import { Injectable } from '@nestjs/common';
import type { Db } from '@plate/db';
import { sql } from 'drizzle-orm';

import { InjectDb } from '../database/database.tokens.js';

@Injectable()
export class HealthRepository {
  constructor(@InjectDb() private readonly db: Db) {}

  async ping(): Promise<void> {
    await this.db.execute(sql`select 1`);
  }
}
