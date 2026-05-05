import { NextResponse } from "next/server";

import { findStationById } from "@/lib/server/monitoring-data";
import { withRequestLogging } from "@/lib/server/api-middleware";
import { getRequestLogger } from "@/lib/server/logger";

async function getStationById(
  request: Request,
  context: { params?: Promise<Record<string, string>> }
) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestLogger = getRequestLogger(requestId);
  const params = (await context.params) ?? {};
  const id = params.id;

  requestLogger.debug(
    {
      event: "station_lookup_started",
      stationId: id,
    },
    "Looking up station by id"
  );

  const station = id ? findStationById(String(id)) : null;

  if (!station) {
    requestLogger.warn(
      {
        event: "station_not_found",
        stationId: id,
      },
      "Requested station was not found"
    );

    return NextResponse.json(
      {
        success: false,
        error: { message: "Not found", code: 404 },
      },
      { status: 404 }
    );
  }

  requestLogger.info(
    {
      event: "station_returned",
      stationId: station.id,
      stationType: station.type,
    },
    "Station returned successfully"
  );

  return NextResponse.json({
    success: true,
    data: station,
  });
}

export const GET = withRequestLogging(getStationById, {
  routeName: "GET /api/stations/[id]",
});
