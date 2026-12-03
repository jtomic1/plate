import type { INestApplication } from '@nestjs/common';

/** App-level setup shared by main.ts, the OpenAPI export (PR 6) and integration tests (PR 7). */
export function configureApp(app: INestApplication): void {
  app.useSecurityHeaders();
  app.setGlobalPrefix('api');
}
