export type StationType = "urban" | "industrial" | "rural";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MonitoringStation {
  id: string;
  name: string;
  type: StationType;
  coordinates: Coordinates;
  createdAt: string;
}