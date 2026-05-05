import { NextResponse } from "next/server";

import { listStations } from "@/lib/server/monitoring-data";
import { withRequestLogging } from "@/lib/server/api-middleware";
import { getRequestLogger } from "@/lib/server/logger";

async function getStations(request: Request) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestLogger = getRequestLogger(requestId);
  const stations = listStations();

  requestLogger.info(
    {
      event: "stations_listed",
      stationsCount: stations.length,
    },
    "Stations returned successfully"
  );

  return NextResponse.json({
    success: true,
    data: stations,
  });
}

export const GET = withRequestLogging(getStations, {
  routeName: "GET /api/stations",
});
