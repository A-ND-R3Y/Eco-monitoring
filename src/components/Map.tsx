"use client";

import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

import { trackEvent } from "@/lib/analytics";
import type { MonitoringStation } from "@/types/station";

interface MapProps {
  stations: Array<MonitoringStation & { pm25?: number }>;
  selectedStation: string | null;
  onSelect: (stationId: string) => void;
}

function getMarkerIcon(pm25?: number, active?: boolean) {
  let color = "green";

  if (pm25 === undefined) color = "blue";
  else if (pm25 > 50) color = "red";
  else if (pm25 > 25) color = "orange";

  if (active) color = "violet";

  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });
}

function MapInteractionsTracker() {
  useMapEvents({
    click(event) {
      trackEvent("map_interaction", {
        interaction_type: "click",
        latitude: Number(event.latlng.lat.toFixed(5)),
        longitude: Number(event.latlng.lng.toFixed(5)),
      });
    },
    zoomend(event) {
      trackEvent("map_interaction", {
        interaction_type: "zoom",
        zoom_level: event.target.getZoom(),
      });
    },
  });

  return null;
}

export default function Map({
  stations,
  selectedStation,
  onSelect,
}: MapProps) {
  useEffect(() => {
    trackEvent("map_view", {
      stations_count: stations.length,
    });
  }, [stations.length]);

  return (
    <MapContainer
      center={[49, 31]}
      zoom={6}
      style={{ height: "500px", width: "100%" }}
    >
      <MapInteractionsTracker />

      <TileLayer
        attribution="© OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {stations.map((station) => (
        <Marker
          key={station.id}
          position={[
            station.coordinates.latitude,
            station.coordinates.longitude,
          ]}
          icon={getMarkerIcon(
            station.pm25,
            station.id === selectedStation
          )}
          eventHandlers={{
            click: () => {
              trackEvent("map_station_click", {
                station_id: station.id,
                station_name: station.name,
                station_type: station.type,
              });
              onSelect(station.id);
            },
          }}
        >
          <Popup>
            <strong>{station.name}</strong>
            <br />
            {"\u0422\u0438\u043f:"} {station.type}
            <br />
            PM2.5:{" "}
            {station.pm25
              ? station.pm25.toFixed(2)
              : "Loading..."}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
