import { Injectable, Logger } from '@nestjs/common';
import { type HealthIndicatorResult, HealthIndicatorService } from '@nestjs/terminus';

import { HealthRepository } from './health.repository.js';

@Injectable()
export class DatabaseHealthIndicator {
  private readonly logger = new Logger(DatabaseHealthIndicator.name);

  constructor(
    private readonly repository: HealthRepository,
    private readonly healthIndicatorService: HealthIndicatorService,
  ) {}

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check(key);
    try {
      await this.repository.ping();
      return indicator.up();
    } catch (error) {
      // Terminus 12 turns a thrown error into a 500; a returned down() is what makes it a 503.
      // The cause goes to the log, not into the public response.
      this.logger.warn({ err: error }, 'Database health check failed');
      return indicator.down();
    }
  }
}
