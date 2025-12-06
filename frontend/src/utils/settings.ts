export type ThemeMode = "light" | "dark";
export type Density = "compact" | "standard" | "spacious";

export interface AppSettings {
  theme: ThemeMode;
  accentColor: string; // CSS color
  fontScale: number; // 0.85..1.3 multiplier
  density: Density;

  weightSkills: number; // 0..100
  weightExperience: number; // 0..100
  weightEducation: number; // 0..100
  autoSkillExtraction: boolean;

  companyName: string;
  companyTagline: string;
  logoDataUrl: string | null; // stored as data URL

  language: string; // e.g., en, es
  timezone: string; // IANA tz string

  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
    frequency: "instant" | "daily" | "weekly";
    mutedTypes: string[];
  };

  security: {
    twoFactorEnabled: boolean;
  };

  analytics: {
    trackingEnabled: boolean;
    consentGiven: boolean;
  };
}

const STORAGE_KEY = "skillsync:settings";

export const defaultSettings: AppSettings = {
  theme: "light",
  accentColor: "#2563eb",
  fontScale: 1,
  density: "standard",

  weightSkills: 50,
  weightExperience: 30,
  weightEducation: 20,
  autoSkillExtraction: true,

  companyName: "SkillSync",
  companyTagline: "AI-Powered Talent Matching",
  logoDataUrl: null,

  language: "en",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",

  notifications: {
    email: true,
    push: false,
    inApp: true,
    frequency: "instant",
    mutedTypes: [],
  },

  security: {
    twoFactorEnabled: false,
  },

  analytics: {
    trackingEnabled: false,
    consentGiven: false,
  },
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...defaultSettings, ...parsed } as AppSettings;
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function exportSettingsAsJson(settings: AppSettings) {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "skillsync-settings.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function applyAppearance(settings: AppSettings) {
  const root = document.documentElement;
  if (settings.theme === "dark") root.classList.add("dark"); else root.classList.remove("dark");
  root.style.setProperty("--accent", settings.accentColor);
  root.style.setProperty("--font-scale", String(settings.fontScale));
  root.dataset["density"] = settings.density;
}

export function applyThemeFromStoredSettings() {
  const s = loadSettings();
  applyAppearance(s);
}



