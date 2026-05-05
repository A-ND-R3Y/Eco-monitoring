import { notFound } from "next/navigation";

import StationChart from "@/components/StationChart";
import StationDetailsAnalytics from "@/components/StationDetailsAnalytics";
import {
  findStationById,
  listMeasurements,
  listStations,
} from "@/lib/server/monitoring-data";

export const revalidate = 300;

export function generateStaticParams() {
  return listStations().map((station) => ({
    id: station.id,
  }));
}

export default async function StationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const station = findStationById(id);

  if (!station) {
    notFound();
  }

  const measurements = listMeasurements({
    stationId: id,
  });

  return (
    <div>
      <StationDetailsAnalytics
        measurementCount={measurements.length}
        stationId={station.id}
        stationName={station.name}
        stationType={station.type}
      />

      <h1>{station.name}</h1>

      <p>
        {"\u0422\u0438\u043f:"} {station.type}
      </p>

      <p>
        {
          "\u041a\u043e\u043e\u0440\u0434\u0438\u043d\u0430\u0442\u0438:"
        }{" "}
        {station.coordinates.latitude},{" "}
        {station.coordinates.longitude}
      </p>

      <h2>{"\u0413\u0440\u0430\u0444\u0456\u043a PM2.5"}</h2>

      <p>
        {
          "\u041a\u0456\u043b\u044c\u043a\u0456\u0441\u0442\u044c \u0432\u0438\u043c\u0456\u0440\u044e\u0432\u0430\u043d\u044c:"
        }{" "}
        {measurements.length}
      </p>

      <StationChart data={measurements.slice(0, 10)} />
    </div>
  );
}
