import { NextResponse } from "next/server";

import { getLatestMeasurementForStation } from "@/lib/server/monitoring-data";
import { withRequestLogging } from "@/lib/server/api-middleware";
import { getRequestLogger } from "@/lib/server/logger";

async function getCurrentStationMeasurement(
  request: Request,
  context: { params?: Promise<Record<string, string>> }
) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestLogger = getRequestLogger(requestId);
  const params = (await context.params) ?? {};
  const id = params.id;

  const latest = id
    ? getLatestMeasurementForStation(String(id))
    : null;

  if (!latest) {
    requestLogger.warn(
      {
        event: "station_current_measurement_missing",
        stationId: id,
      },
      "No current measurement found for station"
    );

    return NextResponse.json(
      {
        success: false,
        error: { message: "No data found", code: 404 },
      },
      { status: 404 }
    );
  }

  requestLogger.info(
    {
      event: "station_current_measurement_returned",
      stationId: id,
      measurementId: latest.id,
    },
    "Current measurement returned successfully"
  );

  return NextResponse.json({
    success: true,
    data: latest,
  });
}

export const GET = withRequestLogging(
  getCurrentStationMeasurement,
  {
    routeName: "GET /api/stations/[id]/current",
  }
);
