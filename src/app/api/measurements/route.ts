import { NextResponse } from "next/server";

import { listMeasurements } from "@/lib/server/monitoring-data";
import { withRequestLogging } from "@/lib/server/api-middleware";
import { getRequestLogger } from "@/lib/server/logger";
import { validateDate } from "@/lib/validators";

async function getMeasurements(request: Request) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestLogger = getRequestLogger(requestId);
  const { searchParams } = new URL(request.url);

  const stationId = searchParams.get("stationId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const fromDate = validateDate(from);
  const toDate = validateDate(to);

  if (from && !fromDate) {
    requestLogger.warn(
      {
        event: "invalid_query_parameter",
        parameter: "from",
        value: from,
      },
      "Invalid from date filter"
    );

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Invalid 'from' query parameter",
          code: 400,
        },
      },
      { status: 400 }
    );
  }

  if (to && !toDate) {
    requestLogger.warn(
      {
        event: "invalid_query_parameter",
        parameter: "to",
        value: to,
      },
      "Invalid to date filter"
    );

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Invalid 'to' query parameter",
          code: 400,
        },
      },
      { status: 400 }
    );
  }

  const filtered = listMeasurements({
    stationId: stationId ?? undefined,
    from: fromDate,
    to: toDate,
  });

  requestLogger.debug(
    {
      event: "measurements_filtered",
      stationId,
      from,
      to,
      resultCount: filtered.length,
    },
    "Applied measurement filters"
  );

  requestLogger.info(
    {
      event: "measurements_returned",
      resultCount: filtered.length,
    },
    "Measurements returned successfully"
  );

  return NextResponse.json({
    success: true,
    data: filtered,
  });
}

export const GET = withRequestLogging(getMeasurements, {
  routeName: "GET /api/measurements",
});
