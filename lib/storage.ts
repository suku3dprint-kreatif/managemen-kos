import type { AppData } from '@/types';
import { buildSeedData } from './seedData';

const STORAGE_KEY = 'kost-biru-mu21-data';

export function loadAppData(): AppData {
  if (typeof window === 'undefined') return buildSeedData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedData();
      saveAppData(seed);
      return seed;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    return buildSeedData();
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function downloadJSON(data: AppData): void {
  const dateStr = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Kost-Biru-MU-21-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text: string): AppData {
  const parsed = JSON.parse(text);
  if (!parsed.penyewa || !parsed.kamar || !parsed.pembayaran || !parsed.messages || !parsed.config) {
    throw new Error('Struktur file backup tidak valid');
  }
  return parsed as AppData;
}
