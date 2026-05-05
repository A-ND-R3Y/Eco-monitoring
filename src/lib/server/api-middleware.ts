import {
  getClientInfo,
  getRequestLogger,
} from "@/lib/server/logger";
import {
  createErrorResponse,
  normalizeError,
} from "@/lib/server/error-utils";

type RouteContext = {
  params?: Promise<Record<string, string>>;
};

type AppRouteHandler = (
  request: Request,
  context: RouteContext
) => Promise<Response> | Response;

interface LoggingOptions {
  routeName: string;
}

function getRequestId(request: Request) {
  return (
    request.headers.get("x-request-id") ?? crypto.randomUUID()
  );
}

function getStartedAt(request: Request) {
  const headerValue = request.headers.get("x-request-start");
  const startedAt = headerValue ? Number(headerValue) : Date.now();

  return Number.isFinite(startedAt) ? startedAt : Date.now();
}

function getLogLevel(status: number) {
  if (status >= 500) {
    return "error" as const;
  }

  if (status >= 400) {
    return "warn" as const;
  }

  return "info" as const;
}

export function withRequestLogging(
  handler: AppRouteHandler,
  options: LoggingOptions
) {
  return async function loggedHandler(
    request: Request,
    context: RouteContext = {}
  ) {
    const requestId = getRequestId(request);
    const startedAt = getStartedAt(request);
    const requestLogger = getRequestLogger(requestId);
    const client = getClientInfo(request);

    requestLogger.debug(
      {
        event: "request_started",
        method: request.method,
        routeName: options.routeName,
        url: request.url,
        client,
      },
      "Incoming API request"
    );

    try {
      const response = await handler(request, context);
      const durationMs = Date.now() - startedAt;
      const statusCode = response.status;
      const logLevel = getLogLevel(statusCode);

      requestLogger[logLevel](
        {
          event: "request_completed",
          method: request.method,
          routeName: options.routeName,
          url: request.url,
          durationMs,
          statusCode,
          client,
        },
        "API request completed"
      );

      response.headers.set("x-request-id", requestId);
      return response;
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      const normalizedError = normalizeError(error);

      requestLogger.error(
        {
          event: "request_failed",
          method: request.method,
          routeName: options.routeName,
          url: request.url,
          durationMs,
          client,
          error: {
            name: normalizedError.name,
            message: normalizedError.message,
            code: normalizedError.code,
            statusCode: normalizedError.statusCode,
            context: normalizedError.context,
            stack: normalizedError.stack,
          },
        },
        "API request failed"
      );

      return createErrorResponse(normalizedError, requestId);
    }
  };
}
