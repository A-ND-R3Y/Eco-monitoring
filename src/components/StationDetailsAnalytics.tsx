"use client";

import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics";

interface StationDetailsAnalyticsProps {
  measurementCount: number;
  stationId: string;
  stationName: string;
  stationType: string;
}

export default function StationDetailsAnalytics({
  measurementCount,
  stationId,
  stationName,
  stationType,
}: StationDetailsAnalyticsProps) {
  useEffect(() => {
    trackEvent("station_details_view", {
      station_id: stationId,
      station_name: stationName,
      station_type: stationType,
      measurements_count: measurementCount,
    });
  }, [measurementCount, stationId, stationName, stationType]);

  return null;
}
