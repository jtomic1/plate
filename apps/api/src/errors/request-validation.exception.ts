import { BadRequestException } from '@nestjs/common';
import type { FieldError } from '@plate/contracts';

/** Thrown by the validation pipe; the problem filter turns `errors` into field errors. */
export class RequestValidationException extends BadRequestException {
  constructor(readonly errors: FieldError[]) {
    super('The request is invalid.');
  }
}
