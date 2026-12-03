import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { NestFactory } from '@nestjs/core';

import { AppModule } from '../app.module.js';
import { configureApp } from '../app.setup.js';
import { createOpenApiDocument } from './openapi.js';

// Builds the app without listening. The pool connects only on its first query,
// so DATABASE_URL must be valid but no database has to run.
const app = await NestFactory.create(AppModule, { logger: false });

try {
  configureApp(app); // the global prefix must be set, or paths lack /api
  const file = resolve(import.meta.dirname, '../../openapi.json');
  await writeFile(file, `${JSON.stringify(createOpenApiDocument(app), null, 2)}\n`);
  console.log('Wrote %s', file);
} finally {
  await app.close();
}
