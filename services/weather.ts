import { DailyForecastItem, GeoResult, HourlyForecastItem, WeatherBundle } from '@/components/weather/types';
import { VIETNAM_PROVINCES } from '@/constants/vn-provinces';

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODING = 'https://geocoding-api.open-meteo.com/v1/reverse';

function findCurrentWeatherFromHourly(data: any) {
  const now = new Date();
  const times = data.hourly?.time ?? [];
  let closestIdx = 0;
  let minDiff = Infinity;
  for (let i = 0; i < times.length; i++) {
    const t = new Date(times[i]);
    const diff = Math.abs(t.getTime() - now.getTime());
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = i;
    }
  }
  return {
    temp: data.hourly?.temperature_2m?.[closestIdx] ?? 0,
    code: data.hourly?.weather_code?.[closestIdx] ?? 0,
    wind: data.hourly?.wind_speed_10m?.[closestIdx] ?? 0,
    humidity: data.hourly?.relative_humidity_2m?.[closestIdx] ?? 0,
  };
}

function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{Diacritic}+/gu, '')
    .replace(/đ/gi, (m) => (m === 'đ' ? 'd' : 'D'));
}

function maybeAppendVietnam(q: string): string {
  const lower = q.toLowerCase();
  if (lower.includes('viet nam') || lower.includes('vietnam')) return q;
  // Nếu là tên tỉnh/thành VN thì thêm country
  const plain = stripDiacritics(q).toLowerCase();
  const isVN = VIETNAM_PROVINCES.some((p) => stripDiacritics(p).toLowerCase() === plain);
  return isVN ? `${q}, Vietnam` : q;
}

async function geocodeOnce(query: string, language: 'vi' | 'en'): Promise<GeoResult | null> {
  try {
    const url = `${GEOCODING}?name=${encodeURIComponent(query)}&count=1&language=${language}&format=json`;
    const res = await fetch(url);
    if (!res.ok) {
      console.warn('Geocoding failed:', res.status, await res.text());
      return null;
    }
    const data = await res.json();
    const first = data?.results?.[0];
    if (!first) return null;
    return { name: first.name, country: first.country, latitude: first.latitude, longitude: first.longitude };
  } catch (e) {
    console.warn('Geocoding error:', e);
    return null;
  }
}

export async function geocodeCity(query: string): Promise<GeoResult | null> {
  const q1 = maybeAppendVietnam(query.trim());
  // Thử với tiếng Việt trước
  const try1 = await geocodeOnce(q1, 'vi');
  if (try1) return try1;
  // Fallback bỏ dấu
  const q2 = stripDiacritics(q1);
  const try2 = await geocodeOnce(q2, 'en');
  if (try2) return try2;
  // Lần cuối dùng bản gốc tiếng Anh
  return await geocodeOnce(query, 'en');
}

export async function fetchWeatherByCity(query: string): Promise<WeatherBundle | null> {
  const geo = await geocodeCity(query);
  if (!geo) return null;
  try {
    const params = new URLSearchParams({
      latitude: String(geo.latitude),
      longitude: String(geo.longitude),
      hourly: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      current: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
      timezone: 'auto',
    });
    const url = `${OPEN_METEO_BASE}?${params.toString()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      console.warn('Weather fetch failed:', res.status, await res.text());
      return null;
    }
    const data = await res.json();

  const hourly: HourlyForecastItem[] = (data.hourly?.time ?? []).map((t: string, i: number) => ({
    time: t,
    temperatureC: Number(data.hourly.temperature_2m?.[i] ?? 0),
    weatherCode: Number(data.hourly.weather_code?.[i] ?? 0),
  }));

  const daily: DailyForecastItem[] = (data.daily?.time ?? []).map((d: string, i: number) => ({
    date: d,
    maxC: Number(data.daily.temperature_2m_max?.[i] ?? 0),
    minC: Number(data.daily.temperature_2m_min?.[i] ?? 0),
    weatherCode: Number(data.daily.weather_code?.[i] ?? 0),
  }));

  // Nếu current không có hoặc = 0, tìm giờ gần nhất với thời gian hiện tại
  let currentTemp = data.current?.temperature_2m;
  let currentCode = data.current?.weather_code;
  let currentWind = data.current?.wind_speed_10m;
  let currentHumidity = data.current?.relative_humidity_2m;
  
  if (!currentTemp || currentTemp === 0) {
    const hourly = findCurrentWeatherFromHourly(data);
    currentTemp = hourly.temp;
    currentCode = hourly.code;
    currentWind = hourly.wind;
    currentHumidity = hourly.humidity;
  }

  const bundle: WeatherBundle = {
    city: `${geo.name}${geo.country ? ', ' + geo.country : ''}`,
    current: {
      temperatureC: Number(currentTemp),
      weatherCode: Number(currentCode),
      windKmh: Number(currentWind),
      humidityPct: Number(currentHumidity),
    },
    hourly,
    daily,
  };

  return bundle;
  } catch (e) {
    console.warn('Weather fetch error:', e);
    return null;
  }
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoResult | null> {
  async function once(lang: 'vi' | 'en') {
    const url = `${REVERSE_GEOCODING}?latitude=${lat}&longitude=${lon}&count=10&language=${lang}&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const results = data?.results ?? [];
    if (!results.length) return null;
    // Chấm điểm: ưu tiên VN + có city/admin1
    const scored = results.map((r: any) => {
      const isVN = (r.country_code || '').toString().toUpperCase() === 'VN' || /viet\s?nam|vietnam/i.test(r.country || '');
      const hasCity = Boolean(r.city || r.admin2 || r.name);
      const hasProvince = Boolean(r.admin1);
      const score = (isVN ? 10 : 0) + (hasCity ? 2 : 0) + (hasProvince ? 1 : 0);
      return { r, score };
    });
    scored.sort((a: any, b: any) => b.score - a.score);
    const picked = scored[0].r;
    const city = picked.city || picked.admin2 || picked.name;
    const province = picked.admin1;
    let name = province && city && !city.includes(province) ? `${city}, ${province}` : city;
    const country = picked.country || '';
    const countryCode = (picked.country_code || '').toString().toUpperCase();
    const isVN = countryCode === 'VN' || /viet\s?nam|vietnam/i.test(country);
    if (isVN) {
      if (/ho\s?chi\s?minh/i.test(name)) name = 'TP. Hồ Chí Minh';
      if (/ha\s?noi/i.test(name)) name = 'Hà Nội';
    }
    console.log('Reverse geocoded place:', { name, country: isVN ? 'Việt Nam' : picked.country, lat, lon });
    return { name, country: isVN ? 'Việt Nam' : picked.country, latitude: lat, longitude: lon };
  }
  try {
    return (await once('vi')) ?? (await once('en'));
  } catch {
    return null;
  }
}

export async function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherBundle | null> {
  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      hourly: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      current: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
      timezone: 'auto',
    });
    const url = `${OPEN_METEO_BASE}?${params.toString()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();

  const hourly: HourlyForecastItem[] = (data.hourly?.time ?? []).map((t: string, i: number) => ({
    time: t,
    temperatureC: Number(data.hourly.temperature_2m?.[i] ?? 0),
    weatherCode: Number(data.hourly.weather_code?.[i] ?? 0),
  }));

  const daily: DailyForecastItem[] = (data.daily?.time ?? []).map((d: string, i: number) => ({
    date: d,
    maxC: Number(data.daily.temperature_2m_max?.[i] ?? 0),
    minC: Number(data.daily.temperature_2m_min?.[i] ?? 0),
    weatherCode: Number(data.daily.weather_code?.[i] ?? 0),
  }));

  const place = await reverseGeocode(lat, lon);

  // Nếu current không có hoặc = 0, tìm giờ gần nhất với thời gian hiện tại
  let currentTemp = data.current?.temperature_2m;
  let currentCode = data.current?.weather_code;
  let currentWind = data.current?.wind_speed_10m;
  let currentHumidity = data.current?.relative_humidity_2m;
  
  if (!currentTemp || currentTemp === 0) {
    const hourly = findCurrentWeatherFromHourly(data);
    currentTemp = hourly.temp;
    currentCode = hourly.code;
    currentWind = hourly.wind;
    currentHumidity = hourly.humidity;
  }

  const bundle: WeatherBundle = {
    city: place ? `${place.name}` : 'Vị trí hiện tại',
    current: {
      temperatureC: Number(currentTemp),
      weatherCode: Number(currentCode),
      windKmh: Number(currentWind),
      humidityPct: Number(currentHumidity),
    },
    hourly,
    daily,
  };

  return bundle;
  } catch (e) {
    console.warn('Weather by coords error:', e);
    return null;
  }
}

export function describeWeather(code: number): string {
  // Minimal mapping subset of WMO weather codes
  const map: Record<number, string> = {
    0: 'Trời quang',
    1: 'Gần như quang mây',
    2: 'Ít mây',
    3: 'Nhiều mây',
    45: 'Sương mù',
    48: 'Sương muối',
    51: 'Mưa phùn nhẹ',
    61: 'Mưa nhẹ',
    63: 'Mưa',
    65: 'Mưa lớn',
    71: 'Tuyết',
    80: 'Mưa rào',
    95: 'Dông',
  };
  return map[code] ?? 'Thời tiết';
}

export function iconForWeather(code: number): string {
  // Return Ionicons glyph name
  if (code === 0) return 'sunny';
  if (code === 1 || code === 2) return 'partly-sunny';
  if (code === 3 || code === 45 || code === 48) return 'cloudy';
  if ([51, 61, 63, 65, 80].includes(code)) return 'rainy';
  if (code === 71) return 'snow';
  if (code >= 95) return 'thunderstorm';
  return 'cloud';
}


