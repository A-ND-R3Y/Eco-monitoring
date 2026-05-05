import { measurements, stations } from "@/lib/data";
import type { Measurement } from "@/types/measurement";
import type { MonitoringStation } from "@/types/station";

interface MeasurementFilters {
  from?: Date;
  stationId?: string;
  to?: Date;
}

export interface StationWithCurrentPm25
  extends MonitoringStation {
  pm25?: number;
}

export function listStations(): MonitoringStation[] {
  return stations;
}

export function findStationById(
  id: string
): MonitoringStation | null {
  return (
    stations.find((station) => station.id === id) ?? null
  );
}

export function listMeasurements(
  filters: MeasurementFilters = {}
): Measurement[] {
  const { from, stationId, to } = filters;

  return measurements.filter((measurement) => {
    if (stationId && measurement.stationId !== stationId) {
      return false;
    }

    const timestamp = new Date(measurement.timestamp);

    if (from && timestamp < from) {
      return false;
    }

    if (to && timestamp > to) {
      return false;
    }

    return true;
  });
}

export function getLatestMeasurementForStation(
  stationId: string
): Measurement | null {
  const stationMeasurements = measurements.filter(
    (measurement) => measurement.stationId === stationId
  );

  if (stationMeasurements.length === 0) {
    return null;
  }

  return stationMeasurements.reduce((latest, current) => {
    return new Date(current.timestamp).getTime() >
      new Date(latest.timestamp).getTime()
      ? current
      : latest;
  });
}

export function listStationsWithCurrentPm25(): StationWithCurrentPm25[] {
  return stations.map((station) => ({
    ...station,
    pm25: getLatestMeasurementForStation(station.id)?.indicators
      .pm25,
  }));
}
