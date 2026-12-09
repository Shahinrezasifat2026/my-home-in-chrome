export interface WeatherDay {
  date: string;
  code: number;
  maxC: number;
  minC: number;
}

export interface WeatherHour {
  time: string;
  code: number;
  tempC: number;
  isDay: boolean;
}

export interface WeatherData {
  city: string;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  code: number;
  isDay: boolean;
  sunrise?: string;
  sunset?: string;
  daily: WeatherDay[];
  hourly: WeatherHour[];
  fetchedAt: number;
  isCustomCity?: boolean;
}

const CACHE_KEY = 'supermark_weather_cache_v3';
const UNIT_KEY = 'supermark_weather_unit_v1';
const CITY_KEY = 'supermark_weather_custom_city_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

export function getWeatherLabel(code: number): string {
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 85 && code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Clear';
}

export function getSavedTempUnit(): 'C' | 'F' {
  try {
    return localStorage.getItem(UNIT_KEY) === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

export function saveTempUnit(unit: 'C' | 'F'): void {
  try {
    localStorage.setItem(UNIT_KEY, unit);
  } catch {
    // ignore
  }
}

export function formatTemp(tempC: number, unit: 'C' | 'F'): string {
  const val = unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
  return `${Math.round(val)}°${unit}`;
}

export function getCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherData;
    if (!parsed || typeof parsed.tempC !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isWeatherCacheFresh(data: WeatherData | null): boolean {
  if (!data) return false;
  return Date.now() - data.fetchedAt < CACHE_TTL_MS;
}

export function saveCustomCity(city: { name: string; lat: number; lon: number } | null): void {
  try {
    if (city) {
      localStorage.setItem(CITY_KEY, JSON.stringify(city));
    } else {
      localStorage.removeItem(CITY_KEY);
    }
  } catch {
    // ignore
  }
}

export function getSavedCustomCity(): { name: string; lat: number; lon: number } | null {
  try {
    const raw = localStorage.getItem(CITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && parsed.name) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function detectIpLocation(): Promise<{ city: string; lat: number; lon: number }> {
  try {
    const res = await fetch('https://ipwho.is/', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json.success !== false && typeof json.latitude === 'number' && typeof json.longitude === 'number') {
        return {
          city: json.city || json.region || json.country || 'Local',
          lat: json.latitude,
          lon: json.longitude,
        };
      }
    }
  } catch {
    // try fallback
  }

  const res2 = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
  if (!res2.ok) throw new Error('Location lookup failed');
  const json2 = await res2.json();
  if (typeof json2.latitude !== 'number' || typeof json2.longitude !== 'number') {
    throw new Error('Invalid location coordinates');
  }
  return {
    city: json2.city || json2.region || json2.country_name || 'Local',
    lat: json2.latitude,
    lon: json2.longitude,
  };
}

export async function searchCityCoordinates(query: string): Promise<{ name: string; lat: number; lon: number } | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const first = json?.results?.[0];
  if (!first) return null;
  return {
    name: first.name,
    lat: first.latitude,
    lon: first.longitude,
  };
}

export async function fetchWeather(forceRefresh = false): Promise<WeatherData> {
  const cached = getCachedWeather();
  if (!forceRefresh && isWeatherCacheFresh(cached)) {
    return cached!;
  }

  const customCity = getSavedCustomCity();
  const loc = customCity ? { city: customCity.name, lat: customCity.lat, lon: customCity.lon } : await detectIpLocation();

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=4&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Weather fetch failed');
  }
  const json = await res.json();
  const current = json.current || {};
  const dailyRaw = json.daily || {};
  const hourlyRaw = json.hourly || {};

  const daily: WeatherDay[] = (dailyRaw.time || []).slice(0, 4).map((date: string, i: number) => ({
    date,
    code: dailyRaw.weather_code?.[i] ?? 0,
    maxC: dailyRaw.temperature_2m_max?.[i] ?? current.temperature_2m ?? 0,
    minC: dailyRaw.temperature_2m_min?.[i] ?? current.temperature_2m ?? 0,
  }));

  const currentHourMs = Math.floor(Date.now() / (60 * 60 * 1000)) * (60 * 60 * 1000);
  const allHours: WeatherHour[] = (hourlyRaw.time || []).map((time: string, i: number) => ({
    time,
    code: hourlyRaw.weather_code?.[i] ?? 0,
    tempC: hourlyRaw.temperature_2m?.[i] ?? current.temperature_2m ?? 0,
    isDay: (hourlyRaw.is_day?.[i] ?? 1) !== 0,
  }));
  const upcomingHours = allHours.filter((h) => new Date(h.time).getTime() >= currentHourMs);
  const hourly = (upcomingHours.length >= 10 ? upcomingHours : allHours).slice(0, 10);

  const data: WeatherData = {
    city: loc.city,
    tempC: current.temperature_2m ?? 0,
    feelsLikeC: current.apparent_temperature ?? current.temperature_2m ?? 0,
    humidity: current.relative_humidity_2m ?? 0,
    windKmh: current.wind_speed_10m ?? 0,
    code: current.weather_code ?? 0,
    isDay: current.is_day !== 0,
    sunrise: dailyRaw.sunrise?.[0],
    sunset: dailyRaw.sunset?.[0],
    daily,
    hourly,
    fetchedAt: Date.now(),
    isCustomCity: Boolean(customCity),
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('supermark-weather-updated', { detail: data }));
  } catch {
    // ignore
  }

  return data;
}
