import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LOG_KEY = 'smoke_log';
const SETTINGS_KEY = 'smoke_settings';

const DEFAULT_SETTINGS = {
  packPrice: 11,
  dailyGoal: 10,
};

export interface SmokeEntry {
  id: string;
  timestamp: number;
}

interface Settings {
  packPrice: number;
  dailyGoal: number;
}

interface DataContextType {
  log: SmokeEntry[];
  addSmoke: () => void;
  todayCount: number;
  lastSmokeTime: number | null;
  totalSaved: number;
  dailyGoal: number;
  pricePerCig: number;
  streak: number;
  clearLog: () => void;
  updateSettings: (s: Partial<Settings>) => void;
}

const DataContext = createContext<DataContextType>({
  log: [],
  addSmoke: () => {},
  todayCount: 0,
  lastSmokeTime: null,
  totalSaved: 0,
  dailyGoal: DEFAULT_SETTINGS.dailyGoal,
  pricePerCig: DEFAULT_SETTINGS.packPrice / 20,
  streak: 0,
  clearLog: () => {},
  updateSettings: () => {},
});

function getStartOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function computeStreak(log: SmokeEntry[], goal: number): number {
  if (log.length === 0) return 0;
  const today = getStartOfDay(new Date());
  let streak = 0;
  let day = today;
  while (true) {
    const next = day + 86400000;
    const count = log.filter((e) => e.timestamp >= day && e.timestamp < next).length;
    if (count > 0 && count <= goal) {
      streak++;
      day -= 86400000;
    } else if (count === 0 && day === today) {
      day -= 86400000;
    } else {
      break;
    }
  }
  return streak;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [log, setLog] = useState<SmokeEntry[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.multiGet([LOG_KEY, SETTINGS_KEY]).then(([[, rawLog], [, rawSettings]]) => {
      if (rawLog) setLog(JSON.parse(rawLog));
      if (rawSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
    });
  }, []);

  const saveLog = useCallback((entries: SmokeEntry[]) => {
    setLog(entries);
    AsyncStorage.setItem(LOG_KEY, JSON.stringify(entries));
  }, []);

  const addSmoke = useCallback(() => {
    const entry: SmokeEntry = { id: Date.now().toString(), timestamp: Date.now() };
    setLog((prev) => {
      const next = [...prev, entry];
      AsyncStorage.setItem(LOG_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearLog = useCallback(() => saveLog([]), [saveLog]);

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const pricePerCig = settings.packPrice / 20;
  const { dailyGoal } = settings;

  const today = getStartOfDay(new Date());
  const tomorrow = today + 86400000;
  const todayCount = log.filter((e) => e.timestamp >= today && e.timestamp < tomorrow).length;
  const lastSmokeTime = log.length > 0 ? Math.max(...log.map((e) => e.timestamp)) : null;

  const dayMap: Record<number, number> = {};
  log.forEach((e) => {
    const key = getStartOfDay(new Date(e.timestamp));
    dayMap[key] = (dayMap[key] || 0) + 1;
  });
  const totalSaved = Object.values(dayMap).reduce((acc, count) => {
    return acc + Math.max(0, dailyGoal - count) * pricePerCig;
  }, 0);

  const streak = computeStreak(log, dailyGoal);

  return (
    <DataContext.Provider value={{
      log, addSmoke, todayCount, lastSmokeTime,
      totalSaved, dailyGoal, pricePerCig, streak,
      clearLog, updateSettings,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
