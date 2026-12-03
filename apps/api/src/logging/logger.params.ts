import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

import type { Params } from 'nestjs-pino';
import type { Options } from 'pino-http';

import type { Env } from '../config/env.js';

const REQUEST_ID_HEADER = 'x-request-id';

/** Reuses a well-formed incoming request id (e.g. set by a proxy), otherwise generates one. */
function requestId(req: IncomingMessage, res: ServerResponse): string {
  const incoming = req.headers[REQUEST_ID_HEADER];
  const id =
    typeof incoming === 'string' && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();
  res.setHeader(REQUEST_ID_HEADER, id);
  return id;
}

export async function loggerParams(env: Pick<Env, 'NODE_ENV' | 'LOG_LEVEL'>): Promise<Params> {
  const options: Options = {
    level: env.LOG_LEVEL,
    genReqId: requestId,
    // Enough to find a request. Headers stay out: they will carry tokens and cookies.
    serializers: {
      req: (req: { id: unknown; method: string; url: string }) => ({
        id: req.id,
        method: req.method,
        url: req.url,
      }),
      res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
    },
  };

  if (env.NODE_ENV === 'production') {
    return { pinoHttp: options }; // JSON lines on stdout
  }

  // A synchronous stream, not a transport: a transport runs in a worker thread
  // and loses whatever is logged while the app shuts down.
  const { default: pretty } = await import('pino-pretty');
  return {
    pinoHttp: [options, pretty({ sync: true, singleLine: true, ignore: 'pid,hostname' })],
  };
}
