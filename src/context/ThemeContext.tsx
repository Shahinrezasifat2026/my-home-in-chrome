import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCachedWeather, WeatherData } from '../utils/weather';

interface ThemeContextValue {
  theme: 'light' | 'dark';
}

function resolveAutoTheme(weather: WeatherData | null): 'light' | 'dark' {
  const now = new Date();
  if (weather?.sunrise && weather?.sunset) {
    const sr = new Date(weather.sunrise).getTime();
    const ss = new Date(weather.sunset).getTime();
    const t = now.getTime();
    if (!Number.isNaN(sr) && !Number.isNaN(ss)) {
      return t >= sr && t < ss ? 'light' : 'dark';
    }
  }
  if (weather && typeof weather.isDay === 'boolean') {
    return weather.isDay ? 'light' : 'dark';
  }
  const hour = now.getHours();
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: resolveAutoTheme(getCachedWeather()),
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => resolveAutoTheme(getCachedWeather()));

  useEffect(() => {
    const update = (customWeather?: WeatherData | null) => {
      setTheme(resolveAutoTheme(customWeather ?? getCachedWeather()));
    };

    update();

    const interval = setInterval(() => update(), 30_000);
    const onWeatherUpdate = (e: Event) => {
      const detail = (e as CustomEvent<WeatherData>).detail;
      update(detail);
    };
    window.addEventListener('supermark-weather-updated', onWeatherUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('supermark-weather-updated', onWeatherUpdate);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.transition = 'background-color 1.2s ease, color 1.2s ease';
    root.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
