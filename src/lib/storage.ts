import type { HistoryEntry, Settings, StyleState } from "./types";

const SETTINGS_KEY = "qr-studio.settings.v1";
const HISTORY_KEY = "qr-studio.history.v1";

export const DEFAULT_STYLE: StyleState = {
  size: 512,
  margin: 4,
  ecc: "M",
  dark: "#18181b",
  light: "#ffffff",
  transparent: false,
  logoDataUrl: null,
  logoScale: 0.18,
  cornerStyle: "square",
  moduleStyle: "square",
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  historyLimit: 40,
  autoSave: true,
  defaultStyle: DEFAULT_STYLE,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function loadSettings(): Settings {
  const settings = readJson(SETTINGS_KEY, DEFAULT_SETTINGS);
  return {
    ...settings,
    defaultStyle: { ...DEFAULT_STYLE, ...settings.defaultStyle },
  };
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw);
    return Array.isArray(entries) ? (entries as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // Storage may be full because of thumbnails; keep the app usable.
  }
}

export function exportJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function importJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        reject(new Error("That file is not valid JSON."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsText(file);
  });
}
