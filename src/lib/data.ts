import { MonitoringStation } from "@/types/station";
import { Measurement } from "@/types/measurement";

export const stations: MonitoringStation[] = [
  {
    id: "1",
    name: "Kyiv Center",
    type: "urban",
    coordinates: { latitude: 50.45, longitude: 30.52 },
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Lviv North",
    type: "urban",
    coordinates: { latitude: 49.84, longitude: 24.03 },
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Dnipro Plant",
    type: "industrial",
    coordinates: { latitude: 48.46, longitude: 35.04 },
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Odesa Port",
    type: "industrial",
    coordinates: { latitude: 46.48, longitude: 30.73 },
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Carpathian Rural",
    type: "rural",
    coordinates: { latitude: 48.92, longitude: 24.71 },
    createdAt: new Date().toISOString(),
  },
];

export const measurements: Measurement[] = Array.from({ length: 100 }).map(
  (_, i) => ({
    id: `m-${i}`,
    stationId: String((i % 5) + 1),
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
    indicators: {
      pm25: Math.random() * 100,
      pm10: Math.random() * 120,
      no2: Math.random() * 80,
      so2: Math.random() * 40,
      o3: Math.random() * 90,
      co: Math.random() * 2,
    },
  })
);