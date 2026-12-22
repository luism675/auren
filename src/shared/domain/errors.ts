export abstract class DomainError extends Error {
  abstract readonly code: string;
}

export class ValidationError extends DomainError {
  readonly code = "VALIDATION";
}

export class NotFoundError extends DomainError {
  readonly code = "NOT_FOUND";
}

export class ConflictError extends DomainError {
  readonly code = "CONFLICT";
}

export class ForbiddenError extends DomainError {
  readonly code = "FORBIDDEN";
}

export class UnauthorizedError extends DomainError {
  readonly code = "UNAUTHORIZED";
}

export class TooManyRequestsError extends DomainError {
  readonly code = "TOO_MANY_REQUESTS";

  constructor(
    message: string,
    readonly reintentarEnSegundos?: number,
  ) {
    super(message);
  }
}
