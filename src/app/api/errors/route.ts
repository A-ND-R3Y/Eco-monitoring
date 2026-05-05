import { NextResponse } from "next/server";

import { AppError } from "@/lib/errors";
import { withRequestLogging } from "@/lib/server/api-middleware";
import { getRequestLogger } from "@/lib/server/logger";

async function reportClientError(request: Request) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestLogger = getRequestLogger(requestId);
  const body = (await request.json()) as {
    boundary?: string;
    componentStack?: string;
    errorDigest?: string;
    message?: string;
    name?: string;
    stack?: string;
    url?: string;
  };

  if (!body.message || !body.url) {
    throw new AppError({
      message: "Client error report payload is incomplete",
      code: "INVALID_CLIENT_ERROR_REPORT",
      statusCode: 400,
      userMessage:
        "Не вдалося обробити звіт про помилку. Спробуйте ще раз.",
      context: {
        hasMessage: Boolean(body.message),
        hasUrl: Boolean(body.url),
      },
    });
  }

  requestLogger.error(
    {
      event: "client_error_reported",
      reportedError: body,
    },
    "Client error reported"
  );

  return NextResponse.json({
    success: true,
    data: {
      requestId,
      received: true,
    },
  });
}

export const POST = withRequestLogging(reportClientError, {
  routeName: "POST /api/errors",
});
