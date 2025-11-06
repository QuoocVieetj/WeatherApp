export type HourlyForecastItem = {
  time: string; // ISO
  temperatureC: number;
  weatherCode: number;
};

export type DailyForecastItem = {
  date: string; // ISO date
  maxC: number;
  minC: number;
  weatherCode: number;
};

export type CurrentWeather = {
  temperatureC: number;
  weatherCode: number;
  windKmh?: number;
  humidityPct?: number;
};

export type WeatherBundle = {
  city: string;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
};

export type GeoResult = { name: string; country?: string; latitude: number; longitude: number };


