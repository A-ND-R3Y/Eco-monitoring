import { NextResponse } from "next/server";

import { AppError, isAppError } from "@/lib/errors";

function getMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}

export function normalizeError(error: unknown) {
  if (isAppError(error)) {
    return error;
  }

  return new AppError({
    message: getMessage(error),
    code: "INTERNAL_SERVER_ERROR",
    statusCode: 500,
    userMessage:
      "На сервері сталася помилка. Спробуйте повторити дію трохи пізніше.",
  });
}

export function createErrorResponse(
  error: unknown,
  requestId: string
) {
  const normalizedError = normalizeError(error);

  return NextResponse.json(
    {
      success: false,
      error: {
        message: normalizedError.userMessage,
        code: normalizedError.code,
        requestId,
      },
    },
    {
      status: normalizedError.statusCode,
      headers: {
        "x-request-id": requestId,
      },
    }
  );
}
