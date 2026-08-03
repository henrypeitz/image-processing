type AppErrorOptions = {
  message: string;
  statusCode?: number;
  code?: string;
};

export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor({
    message,
    statusCode = 500,
    code = "INTERNAL_ERROR",
  }: AppErrorOptions) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class ValidationError extends AppError {
  field: string;

  constructor(message: string, field: string) {
    super({
      message,
      statusCode: 400,
      code: "VALIDATION_ERROR",
    });

    this.name = "ValidationError";
    this.field = field;
  }
}

export class AuthenticationError extends AppError {
  constructor() {
    super({
      message: "Credenciais incorretas.",
      statusCode: 401,
      code: "INVALID_CREDENTIALS",
    });
  }
}

export class AlreadyRegisteredError extends AppError {
  constructor() {
    super({
      message: "Esse endereço de email já foi cadastrado.",
      statusCode: 409,
      code: "ALREADY_REGISTERED",
    });
  }
}

export class DatabaseError extends AppError {
  constructor(message: string, code = "DATABASE_ERROR") {
    super({
      message,
      statusCode: 500,
      code,
    });

    this.name = "DatabaseError";
  }
}

export class NotFoundError extends AppError {
  resource: string;

  constructor(resource: string) {
    super({
      message: `${resource} not found`,
      statusCode: 404,
      code: "NOT_FOUND",
    });

    this.name = "NotFoundError";
    this.resource = resource;
  }
}
