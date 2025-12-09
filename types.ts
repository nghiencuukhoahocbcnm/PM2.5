export interface DistrictData {
  id: string;
  name: string;
  pm25: number; // µg/m³
  aqi: number;
  level: 'Good' | 'Moderate' | 'UnhealthyForSensitive' | 'Unhealthy' | 'VeryUnhealthy' | 'Hazardous';
  lat: number;
  lng: number;
  radius: number; // Radius in meters for map visualization
  path: string; // SVG path for the map (optional/legacy)
}

export interface ForecastFrame {
  timestamp: string; // 'Now', '+24h', '+48h'
  districts: DistrictData[];
}

export interface ComparisonDataPoint {
  hour: string;
  baseline: number;
  hybrid: number;
}

export interface PredictionModelInfo {
  name: string;
  description: string;
  accuracy: number;
}