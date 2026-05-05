import HomePageClient from "@/components/HomePageClient";
import {
  listMeasurements,
  listStations,
  listStationsWithCurrentPm25,
} from "@/lib/server/monitoring-data";

export const revalidate = 300;

export default function HomePage() {
  const stations = listStations();
  const measurements = listMeasurements();
  const stationsWithCurrentPm25 =
    listStationsWithCurrentPm25();

  return (
    <HomePageClient
      stations={stations}
      measurements={measurements}
      stationsWithCurrentPm25={stationsWithCurrentPm25}
    />
  );
}
