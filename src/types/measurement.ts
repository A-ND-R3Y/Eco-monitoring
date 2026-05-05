export interface AirQualityIndicators {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
}

export interface Measurement {
  id: string;
  stationId: string;
  timestamp: string;
  indicators: AirQualityIndicators;
}