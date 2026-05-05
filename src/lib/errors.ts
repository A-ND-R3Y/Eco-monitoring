export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly context?: Record<string, unknown>;
  public readonly userMessage: string;

  constructor(options: {
    message: string;
    code: string;
    statusCode?: number;
    userMessage?: string;
    context?: Record<string, unknown>;
  }) {
    super(options.message);
    this.name = "AppError";
    this.code = options.code;
    this.statusCode = options.statusCode ?? 500;
    this.userMessage =
      options.userMessage ??
      "Сталася помилка. Спробуйте оновити сторінку трохи пізніше.";
    this.context = options.context;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
