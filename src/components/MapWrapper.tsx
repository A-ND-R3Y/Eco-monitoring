"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { trackEvent } from "@/lib/analytics";
import type { StationWithCurrentPm25 } from "@/lib/server/monitoring-data";

const Map = dynamic(() => import("./Map"), {
  ssr: false,
});

interface MapWrapperProps {
  stations: StationWithCurrentPm25[];
  onSelectStation: (stationId: string | null) => void;
  selectedStation: string | null;
}

export default function MapWrapper({
  stations,
  onSelectStation,
  selectedStation,
}: MapWrapperProps) {
  const [showMap, setShowMap] = useState(false);

  return (
    <div>
      <button
        className="btn"
        onClick={() => {
          const nextValue = !showMap;
          setShowMap(nextValue);
          trackEvent("map_toggle", {
            action: nextValue ? "open" : "close",
          });
        }}
        style={{ marginBottom: 20 }}
      >
        {showMap
          ? "\u0421\u0445\u043e\u0432\u0430\u0442\u0438 \u043a\u0430\u0440\u0442\u0443"
          : "\u041f\u043e\u043a\u0430\u0437\u0430\u0442\u0438 \u043a\u0430\u0440\u0442\u0443"}
      </button>

      {showMap ? (
        <Map
          stations={stations}
          selectedStation={selectedStation}
          onSelect={onSelectStation}
        />
      ) : null}
    </div>
  );
}
