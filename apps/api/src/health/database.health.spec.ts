import { HealthIndicatorService } from '@nestjs/terminus';
import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';

import { DatabaseHealthIndicator } from './database.health.js';
import { HealthRepository } from './health.repository.js';

async function createIndicator(ping: () => Promise<void>): Promise<DatabaseHealthIndicator> {
  const moduleRef = await Test.createTestingModule({
    providers: [
      DatabaseHealthIndicator,
      HealthIndicatorService,
      { provide: HealthRepository, useValue: { ping } },
    ],
  }).compile();
  moduleRef.useLogger(false);
  return moduleRef.get(DatabaseHealthIndicator);
}

describe('DatabaseHealthIndicator', () => {
  it('reports up when the database answers', async () => {
    const ping = vi.fn(() => Promise.resolve());
    const indicator = await createIndicator(ping);

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'up' },
    });
    expect(ping).toHaveBeenCalledOnce();
  });

  it('reports down instead of throwing when the query fails', async () => {
    const indicator = await createIndicator(() => Promise.reject(new Error('connection refused')));

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'down' },
    });
  });
});
