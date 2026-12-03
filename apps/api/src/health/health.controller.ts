import { Controller, Get, HttpStatus, Res, ServiceUnavailableException } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { HealthCheck, type HealthCheckResult, HealthCheckService } from '@nestjs/terminus';
import { healthStatusSchema } from '@plate/contracts';
import type { Response } from 'express';

import { DatabaseHealthIndicator } from './database.health.js';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseHealthIndicator,
  ) {}

  /** The process is up. Checks no dependencies, so a database outage never restarts the API. */
  @Get('live')
  @HealthCheck({ swaggerDocumentation: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The process is up.',
    standardSchema: healthStatusSchema,
  })
  live(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }

  /** The API can serve requests: the database answers. */
  @Get('ready')
  @HealthCheck({ swaggerDocumentation: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Ready to serve requests.',
    standardSchema: healthStatusSchema,
  })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'A dependency is down.',
    standardSchema: healthStatusSchema,
  })
  async ready(@Res({ passthrough: true }) res: Response): Promise<HealthCheckResult> {
    try {
      return await this.health.check([() => this.database.isHealthy('database')]);
    } catch (error) {
      if (!(error instanceof ServiceUnavailableException)) {
        throw error;
      }
      // Terminus signals "not ready" by throwing a 503. Send its body as-is, so the
      // problem+json filter (PR 5) doesn't replace it: monitors read one shape for up and down.
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
      return error.getResponse() as HealthCheckResult;
    }
  }
}
