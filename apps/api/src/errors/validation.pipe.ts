import { StandardSchemaValidationPipe } from '@nestjs/common';

import { RequestValidationException } from './request-validation.exception.js';

type IssuePath = readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;

/** ['items', 0, 'email'] becomes 'items.0.email'. */
function formatPath(path: IssuePath): string {
  return (path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.');
}

/** Validates every parameter that declares a schema: `@Body({ schema })`, `@Query({ schema })`, ... */
export function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) =>
      new RequestValidationException(
        issues.map((issue) => ({ path: formatPath(issue.path), message: issue.message })),
      ),
  });
}
