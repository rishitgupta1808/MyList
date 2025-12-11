export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

export class DuplicateItemError extends DomainError {
  constructor(contentId: string) {
    super(`Item ${contentId} already exists in the list`);
    this.name = 'DuplicateItemError';
  }
}

export class MaxListSizeExceededError extends DomainError {
  constructor(maxSize: number) {
    super(`List cannot exceed ${maxSize} items`);
    this.name = 'MaxListSizeExceededError';
  }
}

export class ItemNotFoundError extends DomainError {
  constructor(contentId: string) {
    super(`Item ${contentId} not found in the list`);
    this.name = 'ItemNotFoundError';
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Authentication failed') {
    super(message);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}


