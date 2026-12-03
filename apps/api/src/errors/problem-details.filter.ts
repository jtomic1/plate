import { STATUS_CODES } from 'node:http';

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Problem } from '@plate/contracts';
import type { Response } from 'express';

import { RequestValidationException } from './request-validation.exception.js';

/** Turns every exception into an RFC 9457 problem+json response. */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const problem = this.toProblem(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(problem.status)
      .type('application/problem+json')
      .json(problem);
  }

  private toProblem(exception: unknown): Problem {
    if (exception instanceof RequestValidationException) {
      return { ...problemBase(400), detail: exception.message, errors: exception.errors };
    }
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      return { ...problemBase(exception.getStatus()), detail: exception.message };
    }
    const clientStatus = clientErrorStatus(exception);
    if (clientStatus !== undefined) {
      return problemBase(clientStatus);
    }
    // A bug or an outage: log everything, send nothing internal to the client.
    this.logger.error({ err: exception }, 'Unhandled exception');
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    return { ...problemBase(status), detail: 'An unexpected error occurred.' };
  }
}

function problemBase(status: number): Problem {
  return { type: 'about:blank', title: STATUS_CODES[status] ?? 'Error', status };
}

/** Express middleware errors (e.g. body-parser's 413) carry a 4xx `status` instead of being HttpExceptions. */
function clientErrorStatus(error: unknown): number | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return error.status;
  }
  return undefined;
}
