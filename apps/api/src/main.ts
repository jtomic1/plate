import { Logger as NestLogger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';

import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';

// bufferLogs holds Nest's startup lines until pino takes over, so every line has one format.
const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(Logger));
configureApp(app);
// On SIGINT/SIGTERM: stop accepting requests, finish in-flight ones, run shutdown hooks.
app.enableShutdownHooks();

const port = app.get<ConfigService<Env, true>>(ConfigService).get('API_PORT', { infer: true });
await app.listen(port);
new NestLogger('Bootstrap').log(`Listening on http://127.0.0.1:${String(port)}/api`);
