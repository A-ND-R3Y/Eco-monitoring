"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import AppErrorBoundary from "@/components/AppErrorBoundary";
import type { StationWithCurrentPm25 } from "@/lib/server/monitoring-data";
import type { Measurement } from "@/types/measurement";
import type { MonitoringStation } from "@/types/station";

const MapWrapper = dynamic(() => import("./MapWrapper"), {
  ssr: false,
  loading: () => (
    <p>
      {
        "\u0417\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f \u043c\u043e\u0434\u0443\u043b\u044f \u043a\u0430\u0440\u0442\u0438..."
      }
    </p>
  ),
});

const Charts = dynamic(() => import("./Charts"), {
  ssr: false,
  loading: () => (
    <p>
      {
        "\u0417\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f \u0430\u043d\u0430\u043b\u0456\u0442\u0438\u0447\u043d\u0438\u0445 \u0433\u0440\u0430\u0444\u0456\u043a\u0456\u0432..."
      }
    </p>
  ),
});

const UI_TEXT = {
  chartsErrorDescription:
    "\u0410\u043d\u0430\u043b\u0456\u0442\u0438\u0447\u043d\u0456 \u0433\u0440\u0430\u0444\u0456\u043a\u0438 \u0442\u0438\u043c\u0447\u0430\u0441\u043e\u0432\u043e \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0456. \u0421\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u043e\u043d\u043e\u0432\u0438\u0442\u0438 \u0441\u0442\u043e\u0440\u0456\u043d\u043a\u0443 \u0430\u0431\u043e \u043f\u043e\u0432\u0435\u0440\u043d\u0443\u0442\u0438\u0441\u044f \u0442\u0440\u043e\u0445\u0438 \u043f\u0456\u0437\u043d\u0456\u0448\u0435.",
  chartsErrorTitle:
    "\u041f\u043e\u043c\u0438\u043b\u043a\u0430 \u0432 \u043c\u043e\u0434\u0443\u043b\u0456 \u0433\u0440\u0430\u0444\u0456\u043a\u0456\u0432",
  chartsHeading:
    "\u0410\u043d\u0430\u043b\u0456\u0442\u0438\u043a\u0430 \u0434\u0430\u043d\u0438\u0445",
  chartsPlaceholder:
    "\u041f\u0440\u043e\u043a\u0440\u0443\u0442\u0456\u0442\u044c \u0441\u0442\u043e\u0440\u0456\u043d\u043a\u0443 \u0434\u043e \u0431\u043b\u043e\u043a\u0443 \u0437 \u0433\u0440\u0430\u0444\u0456\u043a\u0430\u043c\u0438, \u0449\u043e\u0431 \u0437\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0438\u0442\u0438 \u0430\u043d\u0430\u043b\u0456\u0442\u0438\u043a\u0443 \u043b\u0438\u0448\u0435 \u043a\u043e\u043b\u0438 \u0432\u043e\u043d\u0430 \u0441\u043f\u0440\u0430\u0432\u0434\u0456 \u043f\u043e\u0442\u0440\u0456\u0431\u043d\u0430.",
  mapErrorDescription:
    "\u041a\u0430\u0440\u0442\u0443 \u0442\u0438\u043c\u0447\u0430\u0441\u043e\u0432\u043e \u043d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u0432\u0456\u0434\u043e\u0431\u0440\u0430\u0437\u0438\u0442\u0438. \u0420\u0435\u0448\u0442\u0430 \u0434\u0430\u043d\u0438\u0445 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0430, \u0430 \u0441\u043f\u0440\u043e\u0431\u0443 \u043c\u043e\u0436\u043d\u0430 \u043f\u043e\u0432\u0442\u043e\u0440\u0438\u0442\u0438 \u043f\u0456\u0441\u043b\u044f \u043e\u043d\u043e\u0432\u043b\u0435\u043d\u043d\u044f \u0441\u0442\u043e\u0440\u0456\u043d\u043a\u0438.",
  mapErrorTitle:
    "\u041f\u043e\u043c\u0438\u043b\u043a\u0430 \u0432 \u043c\u043e\u0434\u0443\u043b\u0456 \u043a\u0430\u0440\u0442\u0438",
  mapHeading:
    "\u041a\u0430\u0440\u0442\u0430 \u0441\u0442\u0430\u043d\u0446\u0456\u0439",
  resetSelection:
    "\u0421\u043a\u0438\u043d\u0443\u0442\u0438 \u0432\u0438\u0431\u0456\u0440",
  selectedStation:
    "\u041e\u0431\u0440\u0430\u043d\u0430 \u0441\u0442\u0430\u043d\u0446\u0456\u044f:",
  stationDetails:
    "\u0414\u0435\u0442\u0430\u043b\u044c\u043d\u0456\u0448\u0435",
  stationType: "\u0422\u0438\u043f:",
  title:
    "\u0421\u0442\u0430\u043d\u0446\u0456\u0457 \u043c\u043e\u043d\u0456\u0442\u043e\u0440\u0438\u043d\u0433\u0443",
};

interface HomePageClientProps {
  measurements: Measurement[];
  stations: MonitoringStation[];
  stationsWithCurrentPm25: StationWithCurrentPm25[];
}

export default function HomePageClient({
  measurements,
  stations,
  stationsWithCurrentPm25,
}: HomePageClientProps) {
  const [selectedStation, setSelectedStation] =
    useState<string | null>(null);
  const [shouldLoadCharts, setShouldLoadCharts] =
    useState(false);
  const chartsAnchorRef = useRef<HTMLDivElement | null>(null);
  const deferredSelectedStation =
    useDeferredValue(selectedStation);

  useEffect(() => {
    const anchor = chartsAnchorRef.current;

    if (!anchor || shouldLoadCharts) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoadCharts(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "240px 0px",
      }
    );

    observer.observe(anchor);

    return () => {
      observer.disconnect();
    };
  }, [shouldLoadCharts]);

  const filteredMeasurements = useMemo(() => {
    if (!deferredSelectedStation) {
      return measurements;
    }

    return measurements.filter(
      (measurement) =>
        measurement.stationId === deferredSelectedStation
    );
  }, [deferredSelectedStation, measurements]);

  return (
    <div>
      <h1>{UI_TEXT.title}</h1>

      {selectedStation ? (
        <div style={{ marginBottom: 20 }}>
          <strong>{UI_TEXT.selectedStation}</strong>{" "}
          {selectedStation}

          <button
            style={{ marginLeft: 15 }}
            onClick={() => setSelectedStation(null)}
          >
            {UI_TEXT.resetSelection}
          </button>
        </div>
      ) : null}

      <div className="station-grid">
        {stations.map((station) => (
          <div key={station.id} className="card station-card">
            <h2>{station.name}</h2>
            <p>
              {UI_TEXT.stationType} {station.type}
            </p>
            <Link
              href={`/stations/${station.id}`}
              className="btn"
            >
              {UI_TEXT.stationDetails}
            </Link>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 40 }}>{UI_TEXT.mapHeading}</h2>

      <AppErrorBoundary
        fallbackTitle={UI_TEXT.mapErrorTitle}
        fallbackDescription={UI_TEXT.mapErrorDescription}
      >
        <MapWrapper
          stations={stationsWithCurrentPm25}
          selectedStation={selectedStation}
          onSelectStation={setSelectedStation}
        />
      </AppErrorBoundary>

      <div ref={chartsAnchorRef}>
        <h2 style={{ marginTop: 50 }}>
          {UI_TEXT.chartsHeading}
        </h2>

        <AppErrorBoundary
          fallbackTitle={UI_TEXT.chartsErrorTitle}
          fallbackDescription={UI_TEXT.chartsErrorDescription}
        >
          {shouldLoadCharts ? (
            <Charts
              measurements={filteredMeasurements}
              stations={stations}
            />
          ) : (
            <div className="card" style={{ marginTop: 24 }}>
              <p>{UI_TEXT.chartsPlaceholder}</p>
            </div>
          )}
        </AppErrorBoundary>
      </div>
    </div>
  );
}
