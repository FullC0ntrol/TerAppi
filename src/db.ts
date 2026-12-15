import Dexie, { type EntityTable } from 'dexie';
import {
  DEFAULT_DISTRACTIONS, DEFAULT_PER_DAY_A, DEFAULT_PER_DAY_N, DEFAULT_REASONS, DEFAULT_SYMPTOMS,
  type Symptom,
} from './data';

export type Substance = 'A' | 'N';

export type Entry = {
  id?: number;
  ts: number; // ms
  kind: 'situation' | 'sos' | 'slip';
  substances: Substance[];
  craving?: number; // 0–10 (dla SOS: wartość początkowa)
  cravingEnd?: number; // SOS: wartość końcowa
  curve?: { t: number; v: number }[]; // SOS: minuta, siła głodu
  situation?: string;
  thought?: string;
  emotions?: Record<string, number>;
  body?: string;
  behavior?: string;
  // wpadka
  before?: string;
  trigger?: string;
  amount?: string;
  next?: string;
  usedDistractions?: string[];
};

export type DiaryDay = {
  date: string; // YYYY-MM-DD
  marks: Record<string, '+' | '-'>;
  usedA: boolean;
  usedN: boolean;
  note?: string;
  updated: number;
};

export type Task = {
  id?: number;
  created: number;
  title: string;
  note?: string;
  due?: string; // YYYY-MM-DD
  done: boolean;
  photos: string[]; // data URL (JPEG)
};

export type Settings = {
  onboarded: boolean;
  startDate: string; // od kiedy liczymy pieniądze
  lastA: string | null;
  lastN: string | null;
  perDayA: number;
  perDayN: number;
  symptoms: Symptom[];
  distractions: string[];
  reasons: string[];
  reminders: {
    diary: boolean;
    diaryTime: string; // HH:MM
    risk: boolean;
    riskDays: number[]; // 0=nd ... 6=sob
    riskTime: string;
    backup: boolean;
  };
  lastBackup?: number;
};

export function defaultSettings(today: string): Settings {
  return {
    onboarded: false,
    startDate: today,
    lastA: null,
    lastN: null,
    perDayA: DEFAULT_PER_DAY_A,
    perDayN: DEFAULT_PER_DAY_N,
    symptoms: DEFAULT_SYMPTOMS,
    distractions: DEFAULT_DISTRACTIONS,
    reasons: DEFAULT_REASONS,
    reminders: {
      diary: true,
      diaryTime: '21:30',
      risk: true,
      riskDays: [5, 6, 0], // piątek, sobota, niedziela
      riskTime: '18:30',
      backup: true,
    },
  };
}

class DB extends Dexie {
  entries!: EntityTable<Entry, 'id'>;
  diary!: EntityTable<DiaryDay, 'date'>;
  tasks!: EntityTable<Task, 'id'>;
  kv!: EntityTable<{ key: string; value: unknown }, 'key'>;
  constructor() {
    super('dzienniczek');
    this.version(1).stores({
      entries: '++id, ts, kind',
      diary: 'date',
      tasks: '++id, created, done',
      kv: 'key',
    });
  }
}

export const db = new DB();

export async function getSettings(today: string): Promise<Settings> {
  const row = await db.kv.get('settings');
  const base = defaultSettings(today);
  if (!row) return base;
  const v = row.value as Partial<Settings>;
  return { ...base, ...v, reminders: { ...base.reminders, ...(v.reminders ?? {}) } };
}

export async function saveSettings(s: Settings) {
  await db.kv.put({ key: 'settings', value: s });
}

// Prośba do przeglądarki/WebView, by nie czyścić danych przy braku miejsca
export function requestPersistence() {
  try {
    navigator.storage?.persist?.();
  } catch { /* brak wsparcia */ }
}
