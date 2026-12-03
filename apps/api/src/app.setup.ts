import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from './config/env.js';
import { setupSwagger } from './openapi/openapi.js';

/** App-level setup shared by main.ts, the OpenAPI export and integration tests. */
export function configureApp(app: INestApplication): void {
  // Helmet 8's defaults. Registered first, so every response carries them, 404s and errors included.
  app.useSecurityHeaders();
  app.setGlobalPrefix('api');

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  if (config.get('NODE_ENV', { infer: true }) !== 'production') {
    setupSwagger(app);
  }
}
