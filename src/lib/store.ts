"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { HistoryEntry, LockStrategy, Mode, SessionRecord, Version } from "./types";

export type Theme = "light" | "sepia" | "dark";

export interface Settings {
  theme: Theme;
  fontScale: number;
  lineHeight: number;
  measure: number;
  outputFont: "serif" | "sans" | "mono";
  bionic: boolean;
  bionicStrength: number;
  focusRuler: boolean;
  highlightLocks: boolean;
  showDiff: boolean;
  streaming: boolean;
  autoSaveSessions: boolean;
  keepHistory: boolean;
  historyLimit: number;
  rsvpWpm: number;
  rsvpChunk: number;
  ttsRate: number;
  ttsPitch: number;
  showScrybe: boolean;
  scrybeIdle: boolean;
  scrybeChatter: boolean;
  sidebarCollapsed: boolean;
  showStats: boolean;
  showWarnings: boolean;
  autoTakeaways: boolean;
  autoQuestions: boolean;
  autoTitle: boolean;
  confirmClear: boolean;
  hyphenate: boolean;
  justify: boolean;
  paragraphSpacing: number;
  showOnboarding: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  fontScale: 16,
  lineHeight: 1.65,
  measure: 68,
  outputFont: "sans",
  bionic: false,
  bionicStrength: 0.45,
  focusRuler: false,
  highlightLocks: true,
  showDiff: false,
  streaming: true,
  autoSaveSessions: true,
  keepHistory: true,
  historyLimit: 100,
  rsvpWpm: 380,
  rsvpChunk: 1,
  ttsRate: 1,
  ttsPitch: 1,
  showScrybe: true,
  scrybeIdle: true,
  scrybeChatter: true,
  sidebarCollapsed: false,
  showStats: true,
  showWarnings: true,
  autoTakeaways: false,
  autoQuestions: false,
  autoTitle: false,
  confirmClear: true,
  hyphenate: false,
  justify: false,
  paragraphSpacing: 0.9,
  showOnboarding: true,
};

export const PRESETS: { id: string; label: string; note: string; patch: Partial<Settings> }[] = [
  {
    id: "instrument",
    label: "The instrument",
    note: "Default. Quiet, precise, nothing extra.",
    patch: { ...DEFAULT_SETTINGS },
  },
  {
    id: "dyslexia",
    label: "Dyslexia support",
    note: "Bionic on, ruler on, generous line height, short measure.",
    patch: { bionic: true, focusRuler: true, lineHeight: 1.95, measure: 54, fontScale: 18, outputFont: "sans", justify: false },
  },
  {
    id: "study",
    label: "Deep study",
    note: "Serif output, locks highlighted, diff and stats always visible.",
    patch: { outputFont: "serif", highlightLocks: true, showDiff: true, showStats: true, lineHeight: 1.75, measure: 62, autoTakeaways: true, autoQuestions: true },
  },
  {
    id: "speed",
    label: "Speed run",
    note: "Fast RSVP, no chatter, collapsed sidebar, minimal chrome.",
    patch: { rsvpWpm: 620, scrybeChatter: false, sidebarCollapsed: true, showStats: false, bionic: true, streaming: true },
  },
];

export interface OnboardingState {
  visited: boolean;
  ranAdapt: boolean;
  usedLock: boolean;
  triedMode: boolean;
  openedPalette: boolean;
  savedSession: boolean;
  changedTheme: boolean;
  dismissed: boolean;
}

const DEFAULT_ONBOARDING: OnboardingState = {
  visited: false,
  ranAdapt: false,
  usedLock: false,
  triedMode: false,
  openedPalette: false,
  savedSession: false,
  changedTheme: false,
  dismissed: false,
};

export interface WorkspaceDefaults {
  grade: string;
  audience: string;
  language: string;
  lock: LockStrategy;
  tone: string;
  persona: string;
  instructions: string;
}

interface Store {
  settings: Settings;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  applyPreset: (id: string) => void;
  resetSettings: () => void;

  defaults: WorkspaceDefaults;
  setDefault: <K extends keyof WorkspaceDefaults>(k: K, v: WorkspaceDefaults[K]) => void;

  drafts: Record<string, string>;
  setDraft: (mode: string, text: string) => void;

  sessions: SessionRecord[];
  saveSession: (s: Omit<SessionRecord, "id" | "createdAt" | "updatedAt" | "starred">) => string;
  removeSession: (id: string) => void;
  starSession: (id: string) => void;
  clearSessions: () => void;

  history: HistoryEntry[];
  pushHistory: (h: Omit<HistoryEntry, "id" | "at">) => void;
  clearHistory: () => void;

  versions: Version[];
  pushVersion: (v: Omit<Version, "id" | "createdAt">) => void;
  clearVersions: () => void;

  onboarding: OnboardingState;
  markStep: (k: keyof OnboardingState) => void;
  resetOnboarding: () => void;

  lastExpression: string;
  setExpression: (id: string) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      setSetting: (k, v) => set({ settings: { ...get().settings, [k]: v } }),
      applyPreset: (id) => {
        const p = PRESETS.find((x) => x.id === id);
        if (p) set({ settings: { ...get().settings, ...p.patch } });
      },
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),

      defaults: {
        grade: "g7-8",
        audience: "middle",
        language: "en",
        lock: "balanced",
        tone: "Plain",
        persona: "scrybe",
        instructions: "",
      },
      setDefault: (k, v) => set({ defaults: { ...get().defaults, [k]: v } }),

      drafts: {},
      setDraft: (mode, text) => set({ drafts: { ...get().drafts, [mode]: text } }),

      sessions: [],
      saveSession: (s) => {
        const id = uid();
        const now = Date.now();
        set({ sessions: [{ ...s, id, createdAt: now, updatedAt: now, starred: false }, ...get().sessions].slice(0, 200) });
        return id;
      },
      removeSession: (id) => set({ sessions: get().sessions.filter((x) => x.id !== id) }),
      starSession: (id) =>
        set({ sessions: get().sessions.map((x) => (x.id === id ? { ...x, starred: !x.starred } : x)) }),
      clearSessions: () => set({ sessions: [] }),

      history: [],
      pushHistory: (h) => {
        if (!get().settings.keepHistory) return;
        const limit = get().settings.historyLimit;
        set({ history: [{ ...h, id: uid(), at: Date.now() }, ...get().history].slice(0, limit) });
      },
      clearHistory: () => set({ history: [] }),

      versions: [],
      pushVersion: (v) =>
        set({ versions: [{ ...v, id: uid(), createdAt: Date.now() }, ...get().versions].slice(0, 40) }),
      clearVersions: () => set({ versions: [] }),

      onboarding: DEFAULT_ONBOARDING,
      markStep: (k) => {
        if (get().onboarding[k]) return;
        set({ onboarding: { ...get().onboarding, [k]: true } });
      },
      resetOnboarding: () => set({ onboarding: DEFAULT_ONBOARDING }),

      lastExpression: "focused",
      setExpression: (id) => set({ lastExpression: id }),
    }),
    {
      name: "cognify-store-v4",
      version: 4,
      partialize: (s) => ({
        settings: s.settings,
        defaults: s.defaults,
        drafts: s.drafts,
        sessions: s.sessions,
        history: s.history,
        versions: s.versions,
        onboarding: s.onboarding,
        lastExpression: s.lastExpression,
      }),
    },
  ),
);

export const ONBOARDING_STEPS: {
  key: keyof OnboardingState;
  title: string;
  body: string;
  cta: string;
  href: string;
  expression: string;
}[] = [
  { key: "visited", title: "Meet the instrument", body: "You are here. That counts.", cta: "Open the dashboard", href: "/", expression: "curious" },
  { key: "ranAdapt", title: "Run one adaptation", body: "Paste anything dense and drop it two grades.", cta: "Go to Adapt", href: "/adapt", expression: "focused" },
  { key: "usedLock", title: "Change a lock strategy", body: "Strict, balanced, relaxed — the locks are the point.", cta: "Try strict lock", href: "/adapt", expression: "guarded" },
  { key: "triedMode", title: "Try a second mode", body: "Summarize, expand, translate or ask.", cta: "Open the playground", href: "/playground", expression: "expansive" },
  { key: "openedPalette", title: "Open the command palette", body: "Press ⌘P. Everything is one keystroke away.", cta: "Show shortcuts", href: "/faq", expression: "energized" },
  { key: "savedSession", title: "Save a session", body: "Sessions live in your browser, nowhere else.", cta: "See sessions", href: "/sessions", expression: "content" },
  { key: "changedTheme", title: "Pick your paper", body: "Ivory, aged sepia, or warm olive-black.", cta: "Open settings", href: "/settings", expression: "radiant" },
];
